// Deploys the TrueRoll contract to Stellar testnet and prints what the app and
// the house bot need.
//
//   node scripts/deploy-testnet.mjs
//
// Uses TRUEROLL_SECRET for the deployer and TRUEROLL_HOUSE_SECRET for the house
// if they are set. Otherwise it generates throwaway keys and funds them with
// friendbot. The house secret is printed once so it can be stored as a GitHub
// secret; it is never written to disk.
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import {
  Address,
  Asset,
  BASE_FEE,
  Contract,
  Keypair,
  Networks,
  Operation,
  TransactionBuilder,
  nativeToScVal,
  rpc,
  hash,
  xdr,
} from "@stellar/stellar-sdk";

const RPC_URL =
  process.env.TRUEROLL_RPC_URL ?? "https://soroban-testnet.stellar.org";
const WASM_PATH =
  process.env.TRUEROLL_WASM ??
  "contract/target/wasm32v1-none/release/trueroll_contract.wasm";
const BANKROLL_XLM = 5000;

const server = new rpc.Server(RPC_URL);

async function submit(source, operation) {
  const account = await server.getAccount(source.publicKey());
  let tx = new TransactionBuilder(account, {
    fee: BASE_FEE,
    networkPassphrase: Networks.TESTNET,
  })
    .addOperation(operation)
    .setTimeout(60)
    .build();

  tx = await server.prepareTransaction(tx);
  tx.sign(source);

  const sent = await server.sendTransaction(tx);
  if (sent.status === "ERROR") {
    throw new Error(`submit failed: ${JSON.stringify(sent.errorResult)}`);
  }

  const final = await server.pollTransaction(sent.hash, { attempts: 30 });
  if (final.status !== rpc.Api.GetTransactionStatus.SUCCESS) {
    throw new Error(`transaction ${sent.hash} finished as ${final.status}`);
  }

  return final;
}

async function fundWithFriendbot(publicKey) {
  const response = await fetch(
    `https://friendbot.stellar.org/?addr=${publicKey}`,
  );
  if (!response.ok) throw new Error(`friendbot failed: ${response.status}`);
}

async function main() {
  if (!existsSync(WASM_PATH)) {
    throw new Error(
      `missing ${WASM_PATH} - build it with cargo build --target wasm32v1-none --release`,
    );
  }

  const source = process.env.TRUEROLL_SECRET
    ? Keypair.fromSecret(process.env.TRUEROLL_SECRET)
    : Keypair.random();
  if (!process.env.TRUEROLL_SECRET) await fundWithFriendbot(source.publicKey());
  console.log(`deployer ${source.publicKey()}`);

  const house = process.env.TRUEROLL_HOUSE_SECRET
    ? Keypair.fromSecret(process.env.TRUEROLL_HOUSE_SECRET)
    : Keypair.random();
  if (!process.env.TRUEROLL_HOUSE_SECRET) {
    await fundWithFriendbot(house.publicKey());
  }
  console.log(`house ${house.publicKey()}`);

  const wasm = readFileSync(WASM_PATH);

  await submit(
    source,
    Operation.invokeHostFunction({
      func: xdr.HostFunction.hostFunctionTypeUploadContractWasm(wasm),
      auth: [],
    }),
  );
  console.log("wasm uploaded");

  const created = await submit(
    source,
    Operation.createCustomContract({
      address: Address.fromString(source.publicKey()),
      wasmHash: hash(wasm),
      salt: Buffer.alloc(32),
    }),
  );

  // Protocol 23 returns the new contract address as the operation's return value.
  const rawReturn = created.returnValue;
  const scVal =
    typeof rawReturn === "string"
      ? xdr.ScVal.fromXDR(rawReturn, "base64")
      : rawReturn;
  const contractId = Address.fromScVal(scVal).toString();
  console.log(`contract ${contractId}`);

  const nativeSac = Asset.native().contractId(Networks.TESTNET);
  const contract = new Contract(contractId);
  await submit(
    source,
    contract.call(
      "initialize",
      Address.fromString(house.publicKey()).toScVal(),
      Address.fromString(nativeSac).toScVal(),
    ),
  );
  console.log("initialized");

  // Bankroll the contract so winning bets can be paid out.
  await submit(
    source,
    new Contract(nativeSac).call(
      "transfer",
      Address.fromString(source.publicKey()).toScVal(),
      Address.fromString(contractId).toScVal(),
      nativeToScVal(BANKROLL_XLM * 10_000_000, { type: "i128" }),
    ),
  );
  console.log(`funded the contract with ${BANKROLL_XLM} XLM`);

  const env = [
    `VITE_CONTRACT_ID=${contractId}`,
    `VITE_SOROBAN_RPC_URL=${RPC_URL}`,
    "VITE_NETWORK_PASSPHRASE=Test SDF Network ; September 2015",
    "",
  ].join("\n");
  writeFileSync("frontend/.env.local", env);
  console.log("wrote frontend/.env.local");

  console.log("\nStore these as repository secrets for the house bot:");
  console.log(`CONTRACT_ID=${contractId}`);
  console.log(`HOUSE_SECRET=${house.secret()}`);
  console.log(`STELLAR_RPC_URL=${RPC_URL}`);
}

main().catch((error) => {
  console.error(error.message ?? error);
  process.exitCode = 1;
});
