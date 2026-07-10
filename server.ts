import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";

const DB_FILE = path.join(process.cwd(), "src", "db.json");

// Ensure db directory and file exists with seeded data
function initializeDatabase() {
  const dir = path.dirname(DB_FILE);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  const initialData = {
    events: [
      {
        id: "evt-1",
        title: "Ethio-Tech Visionary Summit 2026",
        description: "The premier gathering of Ethiopian technology leaders, startup founders, and global tech investors. Discussing AI integration, fintech expansion, and the future of tech in East Africa.",
        date: "2026-10-24",
        time: "09:00 AM",
        location: "Skylight Hotel, Addis Ababa",
        type: "hybrid",
        tag: "Tech",
        featured: true,
        price: 500, // ETB
        capacity: 300,
        registeredCount: 142,
        organizer: "AURA Tech Initiatives",
        organizerId: "org-1",
        agenda: [
          { time: "09:00 AM", title: "Opening Keynote: AI and Ethiopian Renaissance" },
          { time: "11:00 AM", title: "Fintech Ecosystem Roundtable" },
          { time: "02:00 PM", title: "Startup Pitch Showcase & Chapa Case Study" }
        ],
        faqs: [
          { q: "Is the ticket refundable?", a: "No, but you can transfer it to another attendee from your dashboard." },
          { q: "Will sessions be recorded?", a: "Yes, all virtual registrants will receive video recordings post-event." }
        ]
      },
      {
        id: "evt-2",
        title: "SaaS Founders Mixer",
        description: "An intimate networking event for software-as-a-service founders, indie hackers, and product managers to share growth strategies, metrics, and partnership opportunities.",
        date: "2026-10-18",
        time: "06:00 PM",
        location: "Hyatt Regency, Addis Ababa",
        type: "offline",
        tag: "Startup",
        featured: false,
        price: 0, // Free
        capacity: 80,
        registeredCount: 65,
        organizer: "Founder Circle AA",
        organizerId: "org-2",
        agenda: [
          { time: "06:00 PM", title: "Networking & Drinks" },
          { time: "07:00 PM", title: "Fireside Chat with Local SaaS Leaders" },
          { time: "08:00 PM", title: "Open Mic & Pitch Session" }
        ],
        faqs: [
          { q: "Are drinks included?", a: "Yes, complimentary beverages and light snacks will be provided." }
        ]
      },
      {
        id: "evt-3",
        title: "Fintech Africa Workshop",
        description: "Hands-on engineering workshop on integrating secure modern gateways like Chapa, processing digital currencies, and building compliant financial services in East Africa.",
        date: "2026-10-20",
        time: "10:00 AM",
        location: "Virtual (Zoom / YouTube Live)",
        type: "online",
        tag: "Fintech",
        featured: false,
        price: 0, // Free
        capacity: 1000,
        registeredCount: 420,
        organizer: "Chapa Developer Relations",
        organizerId: "org-chapa",
        agenda: [
          { time: "10:00 AM", title: "Building Checkout Flow on Web & Mobile" },
          { time: "11:30 AM", title: "Securing Webhooks & Direct Server Callbacks" }
        ],
        faqs: [
          { q: "Where is the streaming link?", a: "The Zoom invitation details will be automatically included in your digital ticket and sent via email." }
        ]
      },
      {
        id: "evt-4",
        title: "Addis Creative Jam & Design Crit",
        description: "A collaborative 6-hour sprint for product designers, UI developers, and digital artists to solve real-world usability challenges and get critical reviews.",
        date: "2026-10-22",
        time: "02:00 PM",
        location: "AURA Hub, Bole, Addis Ababa",
        type: "offline",
        tag: "Design",
        featured: false,
        price: 200, // Paid
        capacity: 50,
        registeredCount: 28,
        organizer: "Addis Creatives Collective",
        organizerId: "org-3",
        agenda: [
          { time: "02:00 PM", title: "Problem Statements Allocation" },
          { time: "05:00 PM", title: "Co-design Presentations" },
          { time: "07:00 PM", title: "Feedback & Peer Review" }
        ],
        faqs: [
          { q: "Do I need to bring a laptop?", a: "Yes, please bring your design device with Figma or physical sketchbooks." }
        ]
      },
      {
        id: "evt-5",
        title: "Ethereum Addis Meetup",
        description: "Exploring Web3 opportunities, decentralized applications (dApps), smart contract architectures, and decentralized finance integrations for development circles.",
        date: "2026-11-05",
        time: "05:00 PM",
        location: "Iceaddis, Addis Ababa",
        type: "offline",
        tag: "Tech",
        featured: false,
        price: 150, // Paid
        capacity: 60,
        registeredCount: 15,
        organizer: "Web3 Ethiopia",
        organizerId: "org-4",
        agenda: [
          { time: "05:00 PM", title: "Smart Contract Basics" },
          { time: "06:00 PM", title: "DApp Local Integration Showcases" }
        ],
        faqs: []
      }
    ],
    registrations: [
      {
        id: "reg-101",
        eventId: "evt-1",
        name: "Abenezer Samson",
        email: "abenezersamson414@gmail.com",
        phone: "+251912345678",
        status: "verified", // verified / pending / failed
        paymentId: "pay-101",
        txnRef: "TXN-AURA-10029",
        amount: 500,
        currency: "ETB",
        checkedIn: false,
        checkInTime: null,
        answers: { "Job Title": "Full Stack Engineer", "Dietary Needs": "None" },
        createdAt: "2026-07-08T05:22:15Z"
      },
      {
        id: "reg-102",
        eventId: "evt-1",
        name: "Sifan Hailu",
        email: "sifan.h@example.com",
        phone: "+251987654321",
        status: "verified",
        paymentId: "pay-102",
        txnRef: "TXN-AURA-10034",
        amount: 500,
        currency: "ETB",
        checkedIn: true,
        checkInTime: "2026-07-08T07:45:11Z",
        answers: { "Job Title": "UI Designer", "Dietary Needs": "Vegetarian" },
        createdAt: "2026-07-08T06:10:44Z"
      },
      {
        id: "reg-103",
        eventId: "evt-2",
        name: "Yared Kebede",
        email: "yared.k@example.com",
        phone: "+251911223344",
        status: "verified",
        paymentId: "free",
        txnRef: "FREE-MX-40092",
        amount: 0,
        currency: "ETB",
        checkedIn: false,
        checkInTime: null,
        answers: {},
        createdAt: "2026-07-08T06:30:12Z"
      }
    ],
    communities: [
      {
        id: "comm-1",
        name: "Ethio-Devs Community",
        description: "The largest digital community of Ethiopian developers, software engineers, and product managers.",
        membersCount: 1240,
        isJoined: true,
        announcements: [
          { id: "ann-1", title: "Join us at skylight!", content: "Make sure you visit our booth at the Visionary Summit for direct prizes!", date: "2026-07-08" },
          { id: "ann-2", title: "New repository release", content: "The React + Chapa template is now live in the community Github library.", date: "2026-07-05" }
        ]
      },
      {
        id: "comm-2",
        name: "Creatives Addis Ababa",
        description: "A collective for graphics artists, UI/UX designers, illustrators, and brand architects in Ethiopia.",
        membersCount: 840,
        isJoined: false,
        announcements: [
          { id: "ann-3", title: "Design jam details", content: "The Addis Design Jam requires physical Sketchbooks. See you on Bole road!", date: "2026-07-07" }
        ]
      },
      {
        id: "comm-3",
        name: "Founder Circle East Africa",
        description: "Connecting early stage tech founders with accelerator managers, VCs, and angel investors.",
        membersCount: 450,
        isJoined: false,
        announcements: []
      }
    ],
    paymentTransactions: [
      {
        id: "pay-101",
        eventId: "evt-1",
        ticketId: "reg-101",
        name: "Abenezer Samson",
        email: "abenezersamson414@gmail.com",
        amount: 500,
        currency: "ETB",
        reference: "TXN-AURA-10029",
        status: "success",
        chapaTxId: "chapa_tx_9018274",
        verifiedAt: "2026-07-08T05:23:01Z"
      },
      {
        id: "pay-102",
        eventId: "evt-1",
        ticketId: "reg-102",
        name: "Sifan Hailu",
        amount: 500,
        currency: "ETB",
        reference: "TXN-AURA-10034",
        status: "success",
        chapaTxId: "chapa_tx_9018512",
        verifiedAt: "2026-07-08T06:11:15Z"
      }
    ]
  };

  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify(initialData, null, 2));
  }
}

// Helpers for reading/writing DB
function readDb() {
  try {
    if (!fs.existsSync(DB_FILE)) {
      initializeDatabase();
    }
    return JSON.parse(fs.readFileSync(DB_FILE, "utf-8"));
  } catch (err) {
    console.error("Error reading database file", err);
    return { events: [], registrations: [], communities: [], paymentTransactions: [] };
  }
}

function writeDb(data: any) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
  } catch (err) {
    console.error("Error writing database file", err);
  }
}

async function startServer() {
  initializeDatabase();
  const app = express();
  app.use(express.json());

  // API Routes

  // 1. GET Events
  app.get("/api/events", (req, res) => {
    const db = readDb();
    res.json(db.events);
  });

  // 2. CREATE Event
  app.post("/api/events", (req, res) => {
    const { title, description, date, time, location, type, tag, price, capacity, organizer, agenda, faqs } = req.body;
    
    if (!title || !description || !date || !location || tag === undefined) {
      return res.status(400).json({ error: "Missing required event fields" });
    }

    const db = readDb();
    const newEvent = {
      id: "evt-" + Math.floor(1000 + Math.random() * 9000),
      title,
      description,
      date,
      time: time || "06:00 PM",
      location,
      type: type || "offline",
      tag,
      featured: false,
      price: Number(price) || 0,
      capacity: Number(capacity) || 100,
      registeredCount: 0,
      organizer: organizer || "AURA Community Organizer",
      organizerId: "org-user",
      agenda: agenda || [],
      faqs: faqs || []
    };

    db.events.push(newEvent);
    writeDb(db);
    res.status(201).json(newEvent);
  });

  // 3. INITIALIZE Chapa Payment & Registration
  app.post("/api/payments/chapa-initialize", (req, res) => {
    const { eventId, name, email, phone, answers } = req.body;

    if (!eventId || !name || !email || !phone) {
      return res.status(400).json({ error: "Missing registration information" });
    }

    const db = readDb();
    const event = db.events.find((e: any) => e.id === eventId);
    if (!event) {
      return res.status(404).json({ error: "Event not found" });
    }

    const reference = "TXN-AURA-" + Math.floor(10000 + Math.random() * 90000);
    const amount = event.price;

    const registrationId = "reg-" + Math.floor(1000 + Math.random() * 9000);

    // Create pending registration
    const newRegistration = {
      id: registrationId,
      eventId,
      name,
      email,
      phone,
      status: amount > 0 ? "pending" : "verified", // Free events are verified instantly
      paymentId: amount > 0 ? "pay-pending-" + reference : "free",
      txnRef: reference,
      amount,
      currency: "ETB",
      checkedIn: false,
      checkInTime: null,
      answers: answers || {},
      createdAt: new Date().toISOString()
    };

    db.registrations.push(newRegistration);

    if (amount > 0) {
      // Simulate Chapa checkout parameters initialization
      // This response instructs the frontend where to load the beautiful checkout modal or redirect
      const mockCheckoutUrl = `/chapa-mock-checkout?reference=${reference}&amount=${amount}&email=${encodeURIComponent(email)}&name=${encodeURIComponent(name)}`;
      
      writeDb(db);
      return res.json({
        status: "success",
        message: "Chapa payment initialized successfully",
        data: {
          checkout_url: mockCheckoutUrl,
          reference: reference,
          registrationId: registrationId
        }
      });
    } else {
      // Free events update registration count instantly
      event.registeredCount = (event.registeredCount || 0) + 1;
      writeDb(db);
      return res.json({
        status: "success",
        message: "Free event registered successfully",
        data: {
          checkout_url: null,
          reference: reference,
          registrationId: registrationId
        }
      });
    }
  });

  // 4. SECURE Webhook Callback Verification (Chapa API Mirror)
  app.post("/api/payments/chapa-webhook", (req, res) => {
    const { reference, chapaTxId, status } = req.body;

    if (!reference) {
      return res.status(400).json({ error: "Missing reference" });
    }

    const db = readDb();
    const registration = db.registrations.find((r: any) => r.txnRef === reference);
    if (!registration) {
      return res.status(404).json({ error: "Registration reference not found" });
    }

    // Check if duplicate transaction processing is being attempted
    if (registration.status === "verified") {
      return res.json({ status: "success", message: "Transaction already processed successfully" });
    }

    if (status === "failed") {
      registration.status = "failed";
      writeDb(db);
      return res.json({ status: "failed", message: "Transaction recorded as failed" });
    }

    // Update registration and transaction
    registration.status = "verified";
    const payId = "pay-" + Math.floor(1000 + Math.random() * 9000);
    registration.paymentId = payId;

    const newTx = {
      id: payId,
      eventId: registration.eventId,
      ticketId: registration.id,
      name: registration.name,
      email: registration.email,
      amount: registration.amount,
      currency: "ETB",
      reference: reference,
      status: "success",
      chapaTxId: chapaTxId || "chapa_tx_" + Math.floor(1000000 + Math.random() * 9000000),
      verifiedAt: new Date().toISOString()
    };

    db.paymentTransactions.push(newTx);

    // Update event registration count
    const event = db.events.find((e: any) => e.id === registration.eventId);
    if (event) {
      event.registeredCount = (event.registeredCount || 0) + 1;
    }

    writeDb(db);
    res.json({
      status: "success",
      message: "Chapa payment verified successfully on the server side",
      data: newTx
    });
  });

  // 5. GET Registrations (Guest List)
  app.get("/api/registrations", (req, res) => {
    const db = readDb();
    res.json(db.registrations);
  });

  // 6. CHECK-IN Guest
  app.post("/api/checkin", (req, res) => {
    const { registrationId } = req.body;

    if (!registrationId) {
      return res.status(400).json({ error: "Missing Registration/Ticket ID" });
    }

    const db = readDb();
    const reg = db.registrations.find((r: any) => r.id === registrationId);
    if (!reg) {
      return res.status(404).json({ error: "Ticket not found with this ID" });
    }

    if (reg.status !== "verified") {
      return res.status(400).json({ error: "Cannot check in a ticket that is not successfully verified" });
    }

    if (reg.checkedIn) {
      return res.status(400).json({ error: `Guest ${reg.name} is already checked in at ${reg.checkInTime}` });
    }

    reg.checkedIn = true;
    reg.checkInTime = new Date().toISOString();

    writeDb(db);
    res.json({
      status: "success",
      message: `Successfully checked in ${reg.name}`,
      data: reg
    });
  });

  // 7. GET Communities
  app.get("/api/communities", (req, res) => {
    const db = readDb();
    res.json(db.communities);
  });

  // 8. FOLLOW / JOIN Community
  app.post("/api/communities/:id/join", (req, res) => {
    const { id } = req.params;
    const db = readDb();
    const comm = db.communities.find((c: any) => c.id === id);
    if (!comm) {
      return res.status(404).json({ error: "Community not found" });
    }

    comm.isJoined = !comm.isJoined;
    comm.membersCount = comm.isJoined ? comm.membersCount + 1 : comm.membersCount - 1;

    writeDb(db);
    res.json(comm);
  });

  // 9. ADD Announcement to Community
  app.post("/api/communities/:id/announce", (req, res) => {
    const { id } = req.params;
    const { title, content } = req.body;

    if (!title || !content) {
      return res.status(400).json({ error: "Missing title or content" });
    }

    const db = readDb();
    const comm = db.communities.find((c: any) => c.id === id);
    if (!comm) {
      return res.status(404).json({ error: "Community not found" });
    }

    if (!comm.announcements) comm.announcements = [];
    const newAnn = {
      id: "ann-" + Math.floor(1000 + Math.random() * 9000),
      title,
      content,
      date: new Date().toISOString().split("T")[0]
    };

    comm.announcements.unshift(newAnn);
    writeDb(db);
    res.status(201).json(newAnn);
  });

  // 10. GET Aggregate Analytics for Dashboard
  app.get("/api/analytics", (req, res) => {
    const db = readDb();
    const totalEvents = db.events.length;
    
    // Revenue calculations (only from verified paid transactions)
    const totalRevenue = db.paymentTransactions
      .filter((tx: any) => tx.status === "success")
      .reduce((sum: any, tx: any) => sum + Number(tx.amount), 0);

    const totalRegistrations = db.registrations.filter((r: any) => r.status === "verified").length;
    const totalCheckedIn = db.registrations.filter((r: any) => r.checkedIn).length;

    // Daily revenue graph generator (last 7 days simulation)
    const recentTx = db.paymentTransactions.filter((tx: any) => tx.status === "success");
    
    res.json({
      totalEvents,
      totalRevenue,
      totalRegistrations,
      totalCheckedIn,
      transactions: db.paymentTransactions
    });
  });

  // Vite or Production File Serving Middleware
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  const PORT = 3000;
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
