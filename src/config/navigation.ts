export const navigation = [
  {
    label: "System Request",
    children: [
      { label: "Pickup requests", to: "/system-request/dashboard" },
      { label: "Parts orders", to: "/system-request/parts" },
    ],
  },
  {
    label: "Request forms",
    children: [{ label: "Create a request", to: "/request" }],
  },
];
