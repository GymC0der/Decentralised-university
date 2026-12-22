import "@fontsource-variable/manrope";
import "@fontsource-variable/montserrat";
import "./style.css";
import {
  createIcons,
  Layers,
  Wallet,
  Menu,
  ArrowUpRight,
  ShieldCheck,
  MoveHorizontal,
  ArrowDown,
  Boxes,
  Network,
  Database,
} from "lucide";
const icons = {
  Layers,
  Wallet,
  Menu,
  ArrowUpRight,
  ShieldCheck,
  MoveHorizontal,
  ArrowDown,
  Boxes,
  Network,
  Database,
};
createIcons({ icons });
const $ = (q) => document.querySelector(q);
import { tour } from "./tour.js";
const travel = tour();
import abi from "./abi.json";
const courses = [
  null,
  [
    "Blockchain Foundations",
    "boxes",
    "A blockchain is a shared history of transactions. Each block references the previous block by its hash. If someone changes an earlier entry, the reference no longer matches. Network participants use consensus rules to agree on the accepted history.",
    "What links a block to the one before it?",
    "A file name",
    "A hash reference",
    1,
  ],
  [
    "Smart Contracts",
    "network",
    "Smart contracts run code on a blockchain. A function can restrict access by checking the caller address. In Credora, the instructor address is set at deployment. Students can enroll themselves, but only the instructor can issue an award.",
    "Who can issue a Credora award?",
    "The instructor",
    "Any enrolled student",
    0,
  ],
  [
    "Decentralized Storage",
    "database",
    "Content addressing identifies a file by its contents. On IPFS, changing the file creates a different content identifier. A provider still needs to retain the file for others to retrieve it. Pinning asks a node to keep a copy.",
    "What helps keep a file available?",
    "Renaming the file",
    "Pinning a copy",
    1,
  ],
];
const address = import.meta.env.VITE_REGISTRY,
  rpc = import.meta.env.VITE_RPC_URL;
const live = !!(address && rpc),
  dialog = $("dialog"),
  panel = $("#panel");
$("#registryNote").textContent = live
  ? "Look up an official record in this Sepolia registry using a certificate ID."
  : "Enter a demo ID to check whether a certificate saved in this browser is active or revoked.";
$("#facultyNote").textContent = live
  ? "Review a student’s enrollment, issue a certificate or revoke a previous award."
  : "Practice revoking a certificate after passing a quiz, or reset your local demo.";
const demo = JSON.parse(localStorage.getItem("credora-v1") || "{}");
const save = () => localStorage.setItem("credora-v1", JSON.stringify(demo));
let account,
  contract,
  reader,
  selected = 1,
  record,
  serial = 0;
$("#mode").textContent = live ? "Ethereum Sepolia" : "Local demo";
$("#note").textContent = live
  ? "Sepolia testnet · Enrollment transactions are public. Instructor review is required for issuance."
  : "Local demo · Practice with sample credentials stored only in this browser. No wallet required.";
$("#list").innerHTML = courses
  .slice(1)
  .map(
    ([name, icon], i) =>
      `<button class="course" data-do="course" data-id="${i + 1}"><i data-lucide="${icon}"></i><strong>${name}</strong>Micro-lesson & quiz ↗</button>`,
  )
  .join("");
createIcons({ icons });
const btn = (action, label, primary = false) =>
  `<button data-do="${action}" class="${primary ? "primary" : ""}">${label}</button>`;
function show(title, body = "") {
  panel.innerHTML = `<small>${live ? "Sepolia" : "Local demo"}</small><h3>${title}</h3>${body}`;
  if (!dialog.open) dialog.showModal();
  panel.getAnimations().forEach((a) => {
    a.cancel();
    a.play();
  });
  dialog.scrollTop = 0;
}
async function read() {
  if (reader) return reader;
  const { Contract, JsonRpcProvider } = await import("ethers");
  const provider = new JsonRpcProvider(rpc, undefined, { cacheTimeout: -1 });
  if ((await provider.getNetwork()).chainId !== 11155111n)
    throw Error("Wrong network");
  return (reader = new Contract(address, abi, provider));
}
async function connect() {
  if (!window.ethereum) {
    show(
      "Wallet unavailable",
      "<p>Open this site in a browser with an Ethereum wallet extension.</p>",
    );
    return false;
  }
  const { BrowserProvider, Contract } = await import("ethers");
  await ethereum.request({ method: "eth_requestAccounts" });
  if (live)
    await ethereum.request({
      method: "wallet_switchEthereumChain",
      params: [{ chainId: "0xaa36a7" }],
    });
  const signer = await new BrowserProvider(ethereum).getSigner();
  account = signer.address;
  if (live) contract = new Contract(address, abi, signer);
  $("#account").textContent = account.slice(0, 6) + "…" + account.slice(-4);
  return true;
}
window.ethereum?.on?.("accountsChanged", () => {
  if (account) location.reload();
});
window.ethereum?.on?.("chainChanged", () => {
  if (account) location.reload();
});
async function transaction(tx) {
  show("Confirm in your wallet", "<p>Waiting for approval…</p>");
  const result = await tx;
  show(
    "Confirming on Sepolia",
    '<p>Waiting for the transaction receipt.</p><a target="_blank" rel="noopener" href="https://sepolia.etherscan.io/tx/' +
      result.hash +
      '">Track transaction ↗</a>',
  );
  await result.wait();
}
async function state(i) {
  if (!live) return demo[i];
  const c = await read();
  if (!(await c.enrolled(account, i))) return null;
  const id = await c.credentialId(account, i),
    a = await c.awards(id);
  return a.issued ? { id, revoked: a.revoked } : {};
}
async function verify(id) {
  if (live) {
    if (!/^0x[0-9a-f]{64}$/i.test(id))
      return show("Invalid certificate ID", btn("verify", "Try again"));
    const a = await (await read()).awards(id);
    if (a.issued)
      record = {
        id,
        student: a.student,
        course: Number(a.course),
        date: Number(a.issued) * 1000,
        revoked: a.revoked,
      };
    else record = null;
  } else record = Object.values(demo).find((v) => v.id && v.id === id);
  if (!record)
    return show(
      "No matching certificate",
      "<p>" +
        (live
          ? "Check the Sepolia credential ID."
          : "Demo IDs work only in the browser that created them.") +
        "</p>" +
        btn("verify", "Try again"),
    );
  show(
    record.revoked
      ? "Certificate revoked"
      : live
        ? "Verified on Sepolia"
        : "Demo certificate found",
    `<p>${courses[record.course][0]} · ${new Date(record.date).toLocaleDateString()}</p><p>${live ? record.student : "Practice credential · Local browser only"}</p><code>${record.id}</code>` +
      btn("copy", live ? "Copy verification link" : "Copy demo ID", true) +
      btn("verify", "Check another"),
  );
}
async function act(action, id) {
  const i = selected,
    c = courses[i];
  switch (action) {
    case "wallet":
      if (!account && !(await connect())) return;
      return show(
        "Connected wallet",
        "<code>" +
          account +
          "</code><p>" +
          $("#note").textContent +
          "</p>" +
          btn("library", "My learning", true),
      );
    case "library": {
      if (live && !account && !(await connect())) return;
      const rows = await Promise.all(
        [1, 2, 3].map(async (n) => {
          const v = await state(n);
          return v
            ? `<button data-do="course" data-id="${n}">${courses[n][0]} · ${v.revoked ? "Revoked" : v.id ? "Certificate" : "Continue"}</button>`
            : "";
        }),
      );
      return show(
        "My learning",
        rows.join("") ||
          "<p>You haven’t enrolled in a course yet.</p>" +
            btn("browse", "Explore courses", true),
      );
    }
    case "browse":
      dialog.close();
      travel("courses");
      return;
    case "course": {
      selected = Number(id);
      const v = live && !account ? null : await state(selected);
      return show(
        courses[selected][0],
        "<p>" +
          courses[selected][3] +
          "</p><p>" +
          $("#note").textContent +
          "</p>" +
          (v?.id ? btn("award", "View certificate", true) : "") +
          btn(
            v ? "lesson" : "enroll",
            v ? "Open lesson" : live ? "Connect & enroll" : "Enroll for free",
            true,
          ),
      );
    }
    case "enroll":
      if (live) {
        if (!account && !(await connect())) return;
        if (!(await state(i))) await transaction(contract.enroll(i));
      } else {
        demo[i] ??= {};
        save();
      }
      return act("lesson");
    case "lesson":
      return show(c[0], "<p>" + c[2] + "</p>" + btn("quiz", "Take quiz", true));
    case "quiz":
      return show(c[3], btn("answer0", c[4]) + btn("answer1", c[5]));
    case "answer0":
    case "answer1":
      if (+action.at(-1) !== c[6])
        return show(
          "Try again",
          "<p>" + c[2] + "</p>" + btn("quiz", "Retry quiz"),
        );
      if (live)
        return show(
          "Correct answer",
          "<p>The instructor reviews completion independently. Give them your enrolled wallet address.</p><code>" +
            account +
            "</code>" +
            btn("library", "Check status"),
        );
      if (!demo[i].id) {
        demo[i] = {
          id: "DEMO-" + crypto.randomUUID(),
          course: i,
          date: Date.now(),
        };
        save();
      }
      return show("Lesson completed", btn("award", "View certificate", true));
    case "award":
      return verify((await state(i)).id);
    case "verify":
      return show(
        "Verify certificate",
        "<p>" +
          (live
            ? "Look up an award in the Sepolia registry."
            : "Check a practice ID saved in this browser.") +
          '</p><form><input required aria-label="Certificate ID" placeholder="Certificate ID" maxlength="80">' +
          btn("lookup", "Check certificate", true) +
          "</form>",
      );
    case "lookup":
      if ($("input").reportValidity()) return verify($("input").value.trim());
      return;
    case "copy":
      await navigator.clipboard.writeText(
        live ? location.origin + "/?verify=" + record.id : record.id,
      );
      $("[data-do=copy]").textContent = "Copied";
      return;
    case "admin":
      if (live) {
        if (!account && !(await connect())) return;
        if ((await contract.instructor()) !== account)
          return show(
            "Instructor access only",
            "<p>Connect the wallet that deployed the registry.</p>",
          );
      }
      return show(
        "Instructor desk",
        (live
          ? '<p>Issue after reviewing the enrolled student’s work. Revocation is permanent.</p><input aria-label="Student address" placeholder="Student wallet address">'
          : "<p>Practice revoking an award after completing a quiz. Resetting clears all local progress.</p>") +
          '<select aria-label="Course">' +
          courses
            .slice(1)
            .map((a, n) => `<option value="${n + 1}">${a[0]}</option>`)
            .join("") +
          "</select>" +
          (live ? btn("issue", "Issue certificate", true) : "") +
          btn("revoke", "Revoke certificate") +
          (live ? "" : btn("reset", "Reset demo")),
      );
    case "reset":
      if (confirm("Delete all local progress and certificates?")) {
        localStorage.removeItem("credora-v1");
        location.reload();
      }
      return;
    case "issue":
    case "revoke": {
      const n = +$("select").value;
      if (
        action === "revoke" &&
        !confirm("Permanently revoke this certificate?")
      )
        return;
      if (live) {
        const student = $("input").value.trim();
        if (!/^0x[0-9a-f]{40}$/i.test(student))
          return show("Invalid wallet address", btn("admin", "Go back"));
        const key = await contract.credentialId(student, n);
        await transaction(
          action === "issue"
            ? contract.issue(student, n)
            : contract.revoke(key),
        );
        return verify(key);
      }
      if (!demo[n]?.id)
        return show("No certificate yet", btn("browse", "Browse lessons"));
      demo[n].revoked = true;
      save();
      return verify(demo[n].id);
    }
  }
}
async function run(fn) {
  const current = ++serial;
  try {
    await fn();
  } catch (e) {
    if (current === serial)
      show(
        "Unable to complete request",
        "<p>Check the wallet, network and enrollment status. Duplicate awards and unauthorized changes are rejected.</p>" +
          btn("close", "Close"),
      );
    console.error(e);
  }
}
document.addEventListener("click", (e) => {
  const target = e.target.closest("[data-do]"),
    action = target?.dataset.do;
  if (action === "menu") return $("nav").classList.toggle("open");
  $("nav").classList.remove("open");
  if (action === "close" || e.target === dialog) return dialog.close();
  if (!target) return;
  e.preventDefault();
  const room = {
    library: "library",
    course: "courses",
    verify: "verify",
    award: "verify",
    admin: "instructor",
  }[action];
  if (room && room !== document.body.dataset.current) {
    dialog.close();
    travel(room, () => run(() => act(action, target.dataset.id)));
  } else run(() => act(action, target.dataset.id));
});
const lookup = new URLSearchParams(location.search).get("verify");
if (lookup) travel("verify", () => run(() => verify(lookup)));
