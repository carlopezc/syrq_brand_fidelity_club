import { randomUUID } from "node:crypto";
import { CreateTableCommand, ResourceInUseException } from "@aws-sdk/client-dynamodb";
import { GetCommand, PutCommand } from "@aws-sdk/lib-dynamodb";
import type { Customer } from "@syrq/shared";
import { db } from "../dynamodb";

async function createCustomersTable(): Promise<void> {
  try {
    await db.send(
      new CreateTableCommand({
        TableName: "Customers",
        AttributeDefinitions: [{ AttributeName: "customerId", AttributeType: "S" }],
        KeySchema: [{ AttributeName: "customerId", KeyType: "HASH" }],
        BillingMode: "PAY_PER_REQUEST",
      }),
    );
    console.log("Table Customers created");
  } catch (error) {
    if (error instanceof ResourceInUseException) {
      console.log("Table Customers already exists");
      return;
    }
    throw error;
  }
}

async function main(): Promise<void> {
  await createCustomersTable();

  const customer: Customer = {
    customerId: randomUUID(),
    name: "Ana (example)",
    email: "ana@example.com",
    role: "CUSTOMER",
    balance: 0,
    lifetimePoints: 0,
    createdAt: new Date().toISOString(),
  };

  await db.send(new PutCommand({ TableName: "Customers", Item: customer }));
  console.log("Saved:", customer.customerId);

  const result = await db.send(
    new GetCommand({ TableName: "Customers", Key: { customerId: customer.customerId } }),
  );
  console.log("Read back:", result.Item);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
