# 🎓 Credora — Decentralized University

![Three.js](https://img.shields.io/badge/Three.js-3D_Experience-000000?style=for-the-badge&logo=threedotjs)
![Solidity](https://img.shields.io/badge/Solidity-Smart_Contracts-363636?style=for-the-badge&logo=solidity)
![Ethereum](https://img.shields.io/badge/Ethereum-Sepolia-627EEA?style=for-the-badge&logo=ethereum)
![JavaScript](https://img.shields.io/badge/JavaScript-Frontend-F7DF1E?style=for-the-badge&logo=javascript)
![Vite](https://img.shields.io/badge/Vite-Build_Tool-646CFF?style=for-the-badge&logo=vite)
![Vercel](https://img.shields.io/badge/Deployed_on-Vercel-000000?style=for-the-badge&logo=vercel)

### Learn. Achieve. Verify. Without boundaries.

Credora is an immersive decentralized education platform that combines interactive 3D web experiences with blockchain-powered academic credentials.

The platform enables students to explore courses, complete assessments and receive verifiable digital credentials, while authorized instructors manage certificate issuance and revocation through Ethereum smart contracts.

---

## ✨ Key Features

- Immersive interactive 3D university campus
- Seamless scroll-driven camera navigation
- Course enrollment and interactive assessments
- Blockchain-based digital credentials
- Public certificate verification
- Instructor-controlled certificate issuance
- Permanent on-chain credential revocation
- MetaMask wallet integration
- Wallet-free demonstration mode
- Responsive and accessible navigation

## 🏛️ Explore the Virtual Campus

Credora features five interconnected environments within a continuous Three.js scene.

| Environment | Functionality |
|---|---|
| 📚 University Library | Platform introduction |
| 💻 Study Desk | Personal learning dashboard |
| 🎓 Lecture Theatre | Course exploration and enrollment |
| 🗄️ University Archives | Certificate verification |
| 🏢 Faculty Office | Instructor administration |

The campus uses real-time 3D rendering, procedural geometry, texture mapping, precomputed lighting and spline-based camera movement rather than static background images.

## 💡 Problem Statement

Traditional academic certificates can be difficult to authenticate independently. Employers and institutions may need to contact issuing organizations to verify credentials, creating unnecessary delays and administrative overhead.

Credora explores how blockchain can provide publicly verifiable academic records while delivering an engaging digital learning experience.

## ⚙️ How It Works

### Student Workflow

1. Connect a MetaMask wallet.
2. Explore available courses.
3. Enroll in a selected course.
4. Complete the learning material and assessment.
5. Receive a credential after instructor approval.
6. Access and share the credential verification link.

### Instructor Workflow

1. Connect the authorized instructor wallet.
2. Review student learning progress independently.
3. Select the student wallet address and course.
4. Issue a credential through the smart contract.
5. Revoke a credential when necessary.

### Verification Workflow

Anyone can open a credential verification link and check its on-chain status without connecting a wallet.

## 🏗️ System Architecture

```text
       Student / Instructor
                |
                v
      Interactive 3D Frontend
       Three.js + JavaScript
                |
                v
             ethers.js
                |
                v
        MetaMask / RPC
                |
                v
      Solidity Smart Contract
                |
                v
       Ethereum Sepolia
                |
                v
       Credential Registry
```

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| Three.js | Interactive 3D environment |
| WebGL | Hardware-accelerated graphics |
| JavaScript | Application logic |
| Vite | Development and production builds |
| Solidity | Credential smart contract |
| ethers.js v6 | Blockchain communication |
| Ethereum Sepolia | Decentralized credential registry |
| MetaMask | Wallet integration |
| Ganache | Local smart contract testing |
| Vercel | Web application deployment |

## 📚 Available Courses

- Blockchain Foundations
- Smart Contracts
- Decentralized Storage

## 🔐 Smart Contract Functionality

The credential registry records wallet addresses, course identifiers, issuance timestamps and revocation status on the Ethereum blockchain.

The deploying wallet controls certificate issuance and revocation. Each credential has a unique identifier derived from its blockchain, registry, student wallet and course.

This allows third parties to independently verify whether a credential was issued by the registry and whether it remains valid.

## 🖥️ Running Locally

Prerequisites:

- Node.js 22
- npm
- WebGL-compatible browser

```bash
npm ci
npm test
npm run dev
```

Generate a production build:

```bash
npm run build
```

## 🌐 Blockchain Configuration

For Ethereum Sepolia integration, configure the following public environment variables:

```env
VITE_REGISTRY=your_deployed_contract_address
VITE_RPC_URL=your_sepolia_rpc_url
```

Without these variables, the application operates in demonstration mode using browser localStorage.

Never expose private keys through frontend environment variables or GitHub.

## 🌍 Potential Applications

- Digital academic certificate verification
- Online learning platforms
- Professional training credentials
- Institutional credential management
- Recruitment and qualification verification
- Blockchain-based educational infrastructure

## 📌 Project Limitations

Credora is an educational prototype, not an accredited university.

Browser-based assessments do not independently prove course completion to the blockchain. Credential issuance requires instructor approval.

The smart contract has not undergone an external security audit and is intended exclusively for testnet experimentation.

## 🔮 Future Enhancements

- Decentralized identity integration
- Institutional issuer management
- IPFS-based educational resources
- Advanced learning analytics
- Multi-instructor authorization
- Expanded course library
- Verifiable credential standards

## 👨‍💻 Developer

**Roshan Sinha**

Computer Science & Engineering

[Portfolio](https://roshansinhaportfolio.vercel.app/) | [LinkedIn](https://www.linkedin.com/in/roshansinha-tech/)

## 🙏 Acknowledgements

Inspired by the [Decentralised University](https://github.com/GymC0der/decentralised-university) project.

Credora features a new interface, course content, Solidity implementation and immersive 3D campus experience.

---

*Building trust in education through decentralized technology.*
