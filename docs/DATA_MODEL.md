# Data model (DynamoDB)

Designed from `docs/ACCESS_PATTERNS.md` (30 patterns). Draft of 2026-12-05.
Row numbers below refer to that file.

## Design decisions

1. **A few small tables, one per kind of thing.** Easier to read and explain than a single table. Writes that touch several tables use DynamoDB transactions.
2. **Customer ID is a generated unique ID (UUID).** It is not the email, because the email can change and the authentication method is still open.
3. **The QR code value is the customer ID.** The admin scans it and gets the customer directly: no index needed (rows 7 and 17).
4. **Balance and lifetime points are two counters on the customer item.** They are updated in the same transaction as the earning, so reading them is one `get` (rows 4, 6, 26). The tier is not stored: it is calculated from the lifetime points in code (Yute < 2,000 ≤ Moncayo < 5,000 ≤ Asfalto).
5. **Email uniqueness uses a separate `Logins` table.** The primary key of a table is always unique, so a conditional write on it cannot create two logins with the same value. Secondary indexes cannot guarantee uniqueness.
6. **Online duplicates are blocked by the purchase key itself.** For a Shopify order, the purchase ID is the Shopify order ID and the timestamp is the order's creation time, so a retried webhook produces the same key and the conditional write fails harmlessly (row 19).
7. **Earnings are one item per earning, with the points still available.** This is the ledger from Session 2. Spending takes from the earnings that expire soonest.

## Tables

Dates are ISO 8601 UTC strings (`2026-10-12T10:30:00Z`).

### 1. `Customers`
| Key | Attribute |
|---|---|
| Partition key | `customerId` |
| Sort key | none |

Other attributes: `name`, `email`, `role` (`CUSTOMER` or `ADMIN`), `balance` (spendable points), `lifetimePoints`, `createdAt`.

### 2. `Logins`
| Key | Attribute |
|---|---|
| Partition key | `loginKey`, for example `email#ana@example.com` or `google#<googleId>` |
| Sort key | none |

Other attributes: `customerId`. Works for either authentication method.

### 3. `Purchases`
| Key | Attribute |
|---|---|
| Partition key | `customerId` |
| Sort key | `purchasedAt#purchaseId` |

Other attributes: `channel` (`ONLINE` or `STORE`), `amount`, `points`.

### 4. `Earnings`
| Key | Attribute |
|---|---|
| Partition key | `customerId` |
| Sort key | `expiresAt#earningId` |

Other attributes: `points`, `pointsRemaining`, `source` (`PURCHASE` or `REFUND`), `createdAt`, and two attributes that exist only while points remain: `pending` (always `PENDING`) and `expiresAt`.

**Index `pendingByExpiry` (GSI):** partition key `pending`, sort key `expiresAt`. It is a *sparse* index: when an earning is spent or expired, the `pending` attribute is removed and the item disappears from the index, so the index only holds earnings that can still expire.

### 5. `Rewards` (rewards and draws)
| Key | Attribute |
|---|---|
| Partition key | `rewardId` |
| Sort key | none |

Other attributes: `type` (`DRAW` or `DIRECT`), `name`, `description`, `prerequisites` (minimum tier), `costPoints`, `unitsAvailable`, `endsAt`, `status` (`OPEN` or `PAST`), `winnerCustomerId`.

**Index `byStatus` (GSI):** partition key `status`, sort key `endsAt`.

### 6. `Participations`
| Key | Attribute |
|---|---|
| Partition key | `drawId` |
| Sort key | `customerId` |

Other attributes: `customerName` (copied, because there are no joins), `costPaid`, `joinedAt`.

**Index `byCustomer` (GSI):** partition key `customerId`, sort key `drawId`.

### 7. `RewardClaims`
| Key | Attribute |
|---|---|
| Partition key | `customerId` |
| Sort key | `claimedAt#rewardId` |

Other attributes: `costPaid`.

## Each access pattern and how it is answered

| # | How |
|---|---|
| 1 | `Logins` get by `loginKey`, then `Customers` get |
| 2 | `Logins` get by `loginKey`: exists or not |
| 3 | Transaction: put `Customers` + put `Logins` with the condition "login does not exist" |
| 4 | `Customers` get → `balance` |
| 5 | `Earnings` query, `customerId`, ascending; leave out `pointsRemaining` = 0 |
| 6 | `Customers` get → `lifetimePoints`; tier calculated in code |
| 7 | The QR value is the `customerId` |
| 8 | `Rewards` index `byStatus`, `status` = `OPEN`, ascending `endsAt` |
| 9 | `Participations` index `byCustomer`, by `customerId` |
| 10, 14 | `Rewards` get |
| 11 | `Participations` get (`drawId`, `customerId`) |
| 12 | Transaction: check the draw is `OPEN`; put `Participations` (condition: not exists); update `Customers` balance (condition: balance ≥ cost); update the `Earnings` used, soonest expiry first |
| 13, 27 | `Purchases` query, `customerId`, newest first |
| 15 | Transaction: update `Rewards` units − 1 (condition: units > 0); update `Customers` balance (condition: balance ≥ cost); update the `Earnings` used; put `RewardClaims` |
| 16 | As row 1 |
| 17 | `Customers` get by the scanned QR value |
| 18 | Transaction: put `Purchases` (condition: not exists), put `Earnings` (points = amount × 20, expires in one year), update `Customers` (balance + points, lifetime + points) |
| 19 | As row 18, with the Shopify order ID and time; if the condition fails, the duplicate is ignored |
| 20 | `Rewards` index `byStatus`, query `OPEN` and then `PAST` |
| 21, 22 | `Rewards` put / update |
| 23 | `Rewards` delete (rewards only) |
| 24 | `Participations` query by `drawId`; the count is the number of items |
| 25 | `Participations` query by `drawId`; pick one at random; update `Rewards` with `winnerCustomerId` and `status` = `PAST`, condition: no winner yet |
| 26 | `Customers` get |
| 28 | `Earnings` index `pendingByExpiry`, `pending` = `PENDING`, `expiresAt` ≤ now |
| 29 | Per earning, a transaction: set `pointsRemaining` to 0 and remove `pending`/`expiresAt` (condition: still the value we read); update `Customers` balance − that amount |
| 30 | `Participations` query by `drawId`; per participant, a transaction: delete the participation (condition: it exists), put a refund `Earnings` item (expires in one year), update `Customers` balance + cost. At the end, delete the draw (condition: `status` is `OPEN`) |

Spending and refunds never change `lifetimePoints`.

## Things to check or accept

- **Scale.** The design assumes hundreds or thousands of customers, not millions. The `pendingByExpiry` index puts all pending earnings under one partition value, which is fine here but would not scale to very large volumes. The same applies to `byStatus` for rewards.
- **Indexes are eventually consistent.** A new item may take a moment to appear in an index. Fine for the daily expiry job and for the lists.
- **Race conditions.** Two simultaneous joins or spends are protected by the conditions in the transactions. A join at the exact moment an admin deletes the draw (rows 12 and 30) is not fully covered. Accepted for the first version.
- **Transaction size.** A transaction groups up to 100 actions. Spending that touches many earnings, or a refund for many participants, is done per participant or in batches.
- **Not verified yet** (check in the docs when coding): the exact string sort order of the sort keys, and that a transaction can include a condition-only check on another item.
- **Memoria.** The online purchases arrive from a mocked Shopify webhook; the key in decision 6 assumes a retried webhook has the same order ID and creation time.
