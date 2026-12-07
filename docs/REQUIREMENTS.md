# USER STORIES

Context: SYRQ already has a web shop where customers can see their purchases.

Priority for the first version (decided 2026-11-22):
- **Minimum:** 2, 3, 4, 5, 7, 9, 10 (manual entry) and 11.
- **Extra:** 1 (the web shop already shows purchases; the data is still stored), 6 (direct claim, later), 8 (full client profile; a client lookup is still needed for story 10).

## Customer (`CUSTOMER`)

1. As a client, I want to see my purchases, so I can see what I have bought.
   Acceptance criteria:
   - Given I am logged in, when I open "My purchases", then I see all of them.
   - Given I am logged in without purchases, when I open "My purchases", then I see a message saying so.

2. As a client, I want to see my points, so I can decide if I want to use them.
   Acceptance criteria:
   - Given I am logged in, when I open "My points", then I see my current balance.

3. As a client, I want to see the rewards, so I can decide if I want to participate in them.
   Acceptance criteria:
   - Given I am logged in, when I open "Rewards", then I see each reward or draw with its name, description and prerequisites.

4. As a client, I want to register and log in, so that I can access my own account.
   Acceptance criteria:
   - Given I am not registered, when I submit the registration form with valid data, then my account is created with the role `CUSTOMER`.
   - Given I am logged in as `CUSTOMER`, when I try to open an admin page, then access is denied.
   - Given I enter a wrong password, when I try to log in with email and password, then I am not logged in and I see an error. (Only if the email and password option is kept; pending the authentication decision.)

5. As a client, I want to join a draw, so that I can win a reward.
   Acceptance criteria:
   - Given I meet the draw's prerequisites, when I join it, then I appear in its list of participants.
   - Given I do not meet the prerequisites, when I try to join, then I am not added and I see why.
   - Given I have already joined, when I try to join again, then I am not added a second time.
   - Given I have enough points, when I join, then the cost of the draw is taken from my points.
   - Given I do not have enough points, when I try to join, then I am not added and I see why.

6. As a client, I want to claim a reward directly, so that I get it without waiting for a draw.
   Acceptance criteria:
   - Given a reward is available and I meet its prerequisites, when I claim it, then the claim is registered for me and its cost is taken from my points.
   - Given I do not have enough points, when I try to claim it, then I am told why.
   - Given the reward is out of stock, when I try to claim it, then I am told it is unavailable.

## Admin (`ADMIN`)

7. As an admin, I want to see the people's participations, so I can know how many people are participating in the draw.
   Acceptance criteria:
   - Given I am logged in as `ADMIN`, when I open a draw, then I see the number of participants and their names.

8. As an admin, I want to see the client's profiles, so I can check they have the prerequisites of each draw.
   Acceptance criteria:
   - Given I am logged in as `ADMIN`, when I open a client's profile, then I see their points and purchases.

9. As an admin, I want to have access to the different rewards or draws, so I can add, delete and modify them.
   Acceptance criteria:
   - Given I am logged in as `ADMIN`, when I submit the "new reward" form with valid data, then the reward appears in the customers' list.
   - Given I create a reward, when I fill the form, then I can set how many units are available.
   - Given I create a reward or draw, when I fill the form, then I can set its cost in points.
   - Given a draw has no winner yet, when I delete it, then every participant gets their points back.
   - Given a draw has a winner, then it cannot be deleted; it stays as a past draw.
   - Given a reward exists, when I edit or delete it, then customers see the change.

10. As an admin, I want to register a client's purchase, so that it appears in their history and gives them points.
    Acceptance criteria:
    - Given I am logged in as `ADMIN`, when I register a purchase for a client, then it appears in that client's "My purchases" and their points balance is updated.

11. As an admin, I want to pick the winner of a draw, so that the reward is given to one participant.
    Acceptance criteria:
    - Given a draw has participants, when I pick the winner, then one participant is chosen at random and the result is saved.
