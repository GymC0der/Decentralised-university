// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract Credora {
    address public immutable instructor = msg.sender;
    struct Award { address student; uint8 course; uint64 issued; bool revoked; }
    mapping(address => mapping(uint8 => bool)) public enrolled;
    mapping(bytes32 => Award) public awards;
    event Enrolled(address indexed student, uint8 indexed course);
    event Issued(bytes32 indexed id, address indexed student, uint8 indexed course);
    event Revoked(bytes32 indexed id);
    modifier onlyInstructor() { require(msg.sender == instructor, "Instructor only"); _; }
    function enroll(uint8 course) external {
        require(course > 0 && course <= 3, "Unknown course");
        require(!enrolled[msg.sender][course], "Already enrolled");
        enrolled[msg.sender][course] = true;
        emit Enrolled(msg.sender, course);
    }
    function credentialId(address student, uint8 course) public view returns(bytes32) {
        return keccak256(abi.encode(block.chainid, address(this), student, course));
    }
    function issue(address student, uint8 course) external onlyInstructor {
        require(enrolled[student][course], "Not enrolled");
        bytes32 id = credentialId(student, course);
        require(awards[id].issued == 0, "Already issued");
        awards[id] = Award(student, course, uint64(block.timestamp), false);
        emit Issued(id, student, course);
    }
    function revoke(bytes32 id) external onlyInstructor {
        require(awards[id].issued != 0 && !awards[id].revoked, "Inactive");
        awards[id].revoked = true;
        emit Revoked(id);
    }
}
