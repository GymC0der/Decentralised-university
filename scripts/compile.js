import solc from "solc";
import fs from "node:fs";
const content = fs.readFileSync("contracts/Credora.sol", "utf8");
const input = {
  language: "Solidity",
  sources: { "Credora.sol": { content } },
  settings: {
    evmVersion: "shanghai",
    outputSelection: { "*": { "*": ["abi", "evm.bytecode.object"] } },
  },
};
const result = JSON.parse(solc.compile(JSON.stringify(input)));
if (result.errors?.some((e) => e.severity === "error"))
  throw Error(JSON.stringify(result.errors));
export const { abi, evm } = result.contracts["Credora.sol"].Credora;
fs.writeFileSync("src/abi.json", JSON.stringify(abi, null, 2));
