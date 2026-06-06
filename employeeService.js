module.exports = {
  getEmployee: async () => {
    //  default fallback (ONLY for now)
    return {
      id: 1,
      name: "Shivam Kumar Sharma",
      department: "IT",
      leavesRemaining: 8,
      attendance: "92%"
    };
  }
};