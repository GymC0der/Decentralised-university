import { abi, evm } from "./compile.js";
import { ContractFactory, JsonRpcProvider, Wallet } from "ethers";
const rpc = new JsonRpcProvider(process.env.RPC_URL);
if ((await rpc.getNetwork()).chainId !== 11155111n) throw Error("Sepolia only");
const instance = await new ContractFactory(
  abi,
  evm.bytecode.object,
  new Wallet(process.env.DEPLOYER_KEY, rpc),
).deploy();
await instance.waitForDeployment();
console.log("VITE_REGISTRY=" + (await instance.getAddress()));
