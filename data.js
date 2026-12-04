// Sample (mock) data. All names are made up.
const SAMPLE_DATA = {
  users: [
    { email: "ahmed@rentora.pk",  password: "rent123", role: "renter",    name: "Ahmed" },
    { email: "new@rentora.pk",    password: "rent123", role: "renter",    name: "Sana" },   // shows empty screens
    { email: "hassan@rentora.pk", password: "rent123", role: "landowner", name: "Hassan" }
  ],
  rents: [
    { renter: "Ahmed", room: "Room 3", amount: 18000, dueDate: "2026-12-10", status: "Due" },
    { renter: "Bilal", room: "Room 5", amount: 15000, dueDate: "2026-12-08", status: "Due" },
    { renter: "Usman", room: "Room 1", amount: 20000, dueDate: "2026-12-05", status: "Paid" }
  ],
  payments: [
    { renter: "Usman", room: "Room 1", month: "December 2026",  date: "3 Dec 2026", amount: 20000 },
    { renter: "Ahmed", room: "Room 3", month: "November 2026",  date: "8 Nov 2026", amount: 18000 },
    { renter: "Bilal", room: "Room 5", month: "November 2026",  date: "6 Nov 2026", amount: 15000 },
    { renter: "Ahmed", room: "Room 3", month: "October 2026",   date: "9 Oct 2026", amount: 18000 },
    { renter: "Ahmed", room: "Room 3", month: "September 2026", date: "7 Sep 2026", amount: 18000 }
  ],
  complaints: [
    { id: 1, renter: "Ahmed", type: "Water",       text: "No water in the bathroom since morning.", status: "In progress", date: "1 Dec 2026" },
    { id: 2, renter: "Ahmed", type: "Electricity", text: "The room light switch is broken.",        status: "Resolved",    date: "18 Nov 2026" }
  ]
};
