import React, { useState, useEffect } from "react";
import {
  Calendar,
  MapPin,
  Clock,
  Search,
  Plus,
  Users,
  CheckCircle,
  TrendingUp,
  SlidersHorizontal,
  ChevronRight,
  Sparkles,
  Ticket,
  X,
  CreditCard,
  QrCode,
  ShieldAlert,
  ArrowRight,
  Home,
  Briefcase,
  Share2,
  Lock,
  Phone,
  Mail,
  User,
  ExternalLink,
  MessageSquare,
  Volume2,
  Camera,
  Send,
  Copy,
  Check,
  ChevronLeft
} from "lucide-react";
import {
  EventModel,
  CommunityModel,
  RegistrationModel,
  PaymentTransactionModel,
  AnalyticsModel
} from "./types";

export default function App() {
  // Navigation & Filter States
  const [activeTab, setActiveTab] = useState<"explore" | "communities" | "organizer" | "my-tickets">("explore");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  // Domain States (synchronized with backend)
  const [events, setEvents] = useState<EventModel[]>([]);
  const [communities, setCommunities] = useState<CommunityModel[]>([]);
  const [registrations, setRegistrations] = useState<RegistrationModel[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsModel>({
    totalEvents: 0,
    totalRevenue: 0,
    totalRegistrations: 0,
    totalCheckedIn: 0,
    transactions: []
  });

  // UI State Managers
  const [selectedEvent, setSelectedEvent] = useState<EventModel | null>(null);
  const [isCreatingEvent, setIsCreatingEvent] = useState(false);
  const [isRegistering, setIsRegistering] = useState<EventModel | null>(null);
  const [activeTicket, setActiveTicket] = useState<RegistrationModel | null>(null);

  // Chapa Simulation Overlay States
  const [chapaCheckoutUrl, setChapaCheckoutUrl] = useState<string | null>(null);
  const [currentReference, setCurrentReference] = useState<string | null>(null);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);

  // Form states for creating event
  const [newEventTitle, setNewEventTitle] = useState("");
  const [newEventDesc, setNewEventDesc] = useState("");
  const [newEventDate, setNewEventDate] = useState("2026-10-25");
  const [newEventTime, setNewEventTime] = useState("06:00 PM");
  const [newEventLoc, setNewEventLoc] = useState("");
  const [newEventType, setNewEventType] = useState<"offline" | "online" | "hybrid">("offline");
  const [newEventTag, setNewEventTag] = useState("Tech");
  const [newEventPrice, setNewEventPrice] = useState("0");
  const [newEventCapacity, setNewEventCapacity] = useState("100");
  const [newEventOrganizer, setNewEventOrganizer] = useState("My Organizer");

  // Form states for Event Registration
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPhone, setRegPhone] = useState("");
  const [regAnswerJob, setRegAnswerJob] = useState("");
  const [regAnswerDiet, setRegAnswerDiet] = useState("");
  const [regStep, setRegStep] = useState(1); // 1 = Contact details, 2 = Custom questions, 3 = Verify & Confirm

  // Event Sharing State
  const [shareEvent, setShareEvent] = useState<EventModel | null>(null);

  // QR Scanner view state
  const [isScanningActive, setIsScanningActive] = useState(false);
  const [scannedTicketId, setScannedTicketId] = useState("");

  // Search filter inside Check-in panel
  const [guestSearchQuery, setGuestSearchQuery] = useState("");

  // Loading indicator
  const [isLoading, setIsLoading] = useState(true);
  const [successToast, setSuccessToast] = useState<string | null>(null);
  const [errorToast, setErrorToast] = useState<string | null>(null);

  // Community creation state
  const [communityAnnounceTitle, setCommunityAnnounceTitle] = useState("");
  const [communityAnnounceContent, setCommunityAnnounceContent] = useState("");
  const [selectedCommunityForAnn, setSelectedCommunityForAnn] = useState<string | null>(null);

  // Fetch initial data
  const fetchData = async () => {
    try {
      setIsLoading(true);
      const [eventsRes, commsRes, regsRes, analyticsRes] = await Promise.all([
        fetch("/api/events").then(res => res.json()),
        fetch("/api/communities").then(res => res.json()),
        fetch("/api/registrations").then(res => res.json()),
        fetch("/api/analytics").then(res => res.json())
      ]);

      setEvents(eventsRes);
      setCommunities(commsRes);
      setRegistrations(regsRes);
      setAnalytics(analyticsRes);
    } catch (err) {
      console.error("Error loading data from Express server", err);
      showError("Could not connect to the backend database. Retrying...");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const showSuccess = (msg: string) => {
    setSuccessToast(msg);
    setTimeout(() => setSuccessToast(null), 4000);
  };

  const showError = (msg: string) => {
    setErrorToast(msg);
    setTimeout(() => setErrorToast(null), 4000);
  };

  // Create Event Handler
  const handleCreateEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEventTitle || !newEventDesc || !newEventLoc) {
      showError("Please fill in all mandatory event fields");
      return;
    }

    try {
      const response = await fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newEventTitle,
          description: newEventDesc,
          date: newEventDate,
          time: newEventTime,
          location: newEventLoc,
          type: newEventType,
          tag: newEventTag,
          price: Number(newEventPrice),
          capacity: Number(newEventCapacity),
          organizer: newEventOrganizer,
          agenda: [
            { time: "06:00 PM", title: "Arrival & Welcoming Reception" },
            { time: "07:00 PM", title: "Main Event Presentations" },
            { time: "08:30 PM", title: "Interactive Q&A Session" }
          ],
          faqs: [
            { q: "Is registration mandatory?", a: "Yes, seats are strictly limited and checked at the gate." }
          ]
        })
      });

      if (!response.ok) throw new Error("Failed to save event");

      const created = await response.json();
      setEvents(prev => [created, ...prev]);
      setIsCreatingEvent(false);
      showSuccess(`Event "${created.title}" published successfully!`);
      
      // Reset form
      setNewEventTitle("");
      setNewEventDesc("");
      setNewEventLoc("");
      setNewEventPrice("0");
      setNewEventCapacity("100");

      fetchData(); // Sync analytics
    } catch (err) {
      showError("Failed to save event. Ensure server is online.");
    }
  };

  // Register Handler
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isRegistering) return;
    if (!regName || !regEmail || !regPhone) {
      showError("Name, Email and Phone are required.");
      return;
    }

    try {
      const response = await fetch("/api/payments/chapa-initialize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventId: isRegistering.id,
          name: regName,
          email: regEmail,
          phone: regPhone,
          answers: {
            "Job Title": regAnswerJob,
            "Dietary Needs": regAnswerDiet || "None"
          }
        })
      });

      if (!response.ok) throw new Error("Registration failed");

      const result = await response.json();
      
      if (result.status === "success") {
        if (result.data.checkout_url) {
          // Trigger Chapa Checkout Sim Mode
          setChapaCheckoutUrl(result.data.checkout_url);
          setCurrentReference(result.data.reference);
        } else {
          // Free event registered instantly
          showSuccess("RSVP Registered successfully!");
          setIsRegistering(null);
          // Find the generated registration
          const updatedRegs = await fetch("/api/registrations").then(res => res.json());
          setRegistrations(updatedRegs);
          const userReg = updatedRegs.find((r: any) => r.id === result.data.registrationId);
          if (userReg) {
            setActiveTicket(userReg);
          }
          fetchData(); // Update events and analytics
        }
      }
    } catch (err) {
      showError("Failed to initialize registration. Please try again.");
    }
  };

  // Mock Chapa Webhook callback verification
  const simulatePaymentSuccess = async () => {
    if (!currentReference) return;
    setIsProcessingPayment(true);

    try {
      // Send Chapa callback webhook to server
      const response = await fetch("/api/payments/chapa-webhook", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reference: currentReference,
          chapaTxId: "chapa_sim_tx_" + Math.floor(100000 + Math.random() * 900000),
          status: "success"
        })
      });

      if (!response.ok) throw new Error("Payment confirmation failed");

      const result = await response.json();
      if (result.status === "success") {
        showSuccess("Chapa Payment of ETB verified successfully on backend!");
        
        // Retrieve the updated registrations
        const updatedRegs = await fetch("/api/registrations").then(res => res.json());
        setRegistrations(updatedRegs);

        const verifiedReg = updatedRegs.find((r: any) => r.txnRef === currentReference);
        if (verifiedReg) {
          setActiveTicket(verifiedReg);
        }
        
        // Clean state
        setChapaCheckoutUrl(null);
        setCurrentReference(null);
        setIsRegistering(null);
        setRegStep(1);
        setSelectedEvent(null);
        fetchData(); // Sync database
      }
    } catch (err) {
      showError("Failed to confirm payment on server-side. Ticket not issued.");
    } finally {
      setIsProcessingPayment(false);
    }
  };

  // Mock Chapa Webhook callback failure
  const simulatePaymentFailure = async () => {
    if (!currentReference) return;
    setIsProcessingPayment(true);

    try {
      const response = await fetch("/api/payments/chapa-webhook", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reference: currentReference,
          status: "failed"
        })
      });

      if (!response.ok) throw new Error("Payment failure recorded failed");
      showError("Chapa payment cancelled or failed. Ticket has been withheld.");
      setChapaCheckoutUrl(null);
      setCurrentReference(null);
    } catch (err) {
      console.error(err);
    } finally {
      setIsProcessingPayment(false);
    }
  };

  // Manual checkin handler
  const handleManualCheckIn = async (regId: string) => {
    try {
      const response = await fetch("/api/checkin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ registrationId: regId })
      });

      const result = await response.json();
      if (response.ok) {
        showSuccess(result.message);
        fetchData(); // Sync registrations and analytics
      } else {
        showError(result.error || "Could not check in attendee");
      }
    } catch (err) {
      showError("Server check-in communication error");
    }
  };

  // Join Community Handler
  const handleJoinCommunity = async (commId: string) => {
    try {
      const response = await fetch(`/api/communities/${commId}/join`, {
        method: "POST"
      });
      if (response.ok) {
        const updated = await response.json();
        setCommunities(prev => prev.map(c => c.id === commId ? updated : c));
        showSuccess(updated.isJoined ? "Joined community!" : "Left community");
      }
    } catch (err) {
      showError("Could not update community status");
    }
  };

  // Create Announcement handler
  const handleCreateAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCommunityForAnn || !communityAnnounceTitle || !communityAnnounceContent) {
      showError("Please fill out all announcement fields");
      return;
    }

    try {
      const response = await fetch(`/api/communities/${selectedCommunityForAnn}/announce`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: communityAnnounceTitle, content: communityAnnounceContent })
      });

      if (response.ok) {
        showSuccess("Announcement broadcasted successfully to all community members!");
        setCommunityAnnounceTitle("");
        setCommunityAnnounceContent("");
        setSelectedCommunityForAnn(null);
        fetchData();
      } else {
        showError("Failed to post announcement");
      }
    } catch (err) {
      showError("Network error sending announcement");
    }
  };

  const playScanChime = (success: boolean) => {
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContextClass) return;
      const ctx = new AudioContextClass();
      
      if (success) {
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const gainNode = ctx.createGain();
        
        osc1.connect(gainNode);
        osc2.connect(gainNode);
        gainNode.connect(ctx.destination);
        
        osc1.frequency.setValueAtTime(587.33, ctx.currentTime);
        osc1.frequency.setValueAtTime(880.00, ctx.currentTime + 0.1);
        
        gainNode.gain.setValueAtTime(0.1, ctx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.35);
        
        osc1.start();
        osc1.stop(ctx.currentTime + 0.35);
      } else {
        const osc = ctx.createOscillator();
        const gainNode = ctx.createGain();
        osc.type = "sawtooth";
        osc.connect(gainNode);
        gainNode.connect(ctx.destination);
        
        osc.frequency.setValueAtTime(110, ctx.currentTime);
        gainNode.gain.setValueAtTime(0.15, ctx.currentTime);
        gainNode.gain.linearRampToValueAtTime(0.01, ctx.currentTime + 0.3);
        
        osc.start();
        osc.stop(ctx.currentTime + 0.3);
      }
    } catch (e) {
      console.warn("AudioContext block", e);
    }
  };

  const handleQRScanCheckIn = async (ticketId: string) => {
    if (!ticketId) {
      showError("Please enter or select a valid ticket ID.");
      playScanChime(false);
      return;
    }

    try {
      const response = await fetch("/api/checkin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ registrationId: ticketId })
      });

      const result = await response.json();
      if (response.ok) {
        showSuccess(`Scan Verified! ${result.message}`);
        playScanChime(true);
        setScannedTicketId("");
        fetchData();
      } else {
        showError(result.error || "Invalid scan or ticket already checked in.");
        playScanChime(false);
      }
    } catch (err) {
      showError("Server scanning API communication error");
      playScanChime(false);
    }
  };

  const handleShare = (event: EventModel) => {
    setShareEvent(event);
  };

  const parseIcsDateTime = (dateStr: string, timeStr: string): { start: string; end: string } => {
    const cleanDate = dateStr.replace(/[^0-9]/g, ""); // e.g., 20261024
    if (cleanDate.length !== 8) {
      const nowStr = new Date().toISOString().replace(/[-:]/g, "").split(".")[0];
      return { start: nowStr, end: nowStr };
    }

    // default start/end times
    let startHour = 9;
    let startMinute = 0;
    let endHour = 11;
    let endMinute = 0;

    // Try parsing timeStr: e.g. "09:00 AM" or "18:00" or "6:00 PM"
    const timeClean = (timeStr || "").trim();
    const rangeMatch = timeClean.match(/(\d+):(\d+)\s*(AM|PM)?\s*[-–—]\s*(\d+):(\d+)\s*(AM|PM)?/i);
    const singleMatch = timeClean.match(/(\d+):(\d+)\s*(AM|PM)?/i);

    if (rangeMatch) {
      let h1 = parseInt(rangeMatch[1], 10);
      const m1 = parseInt(rangeMatch[2], 10);
      const p1 = rangeMatch[3]?.toUpperCase();
      let h2 = parseInt(rangeMatch[4], 10);
      const m2 = parseInt(rangeMatch[5], 10);
      const p2 = rangeMatch[6]?.toUpperCase();

      if (p1 === "PM" && h1 < 12) h1 += 12;
      if (p1 === "AM" && h1 === 12) h1 = 0;
      if (p2 === "PM" && h2 < 12) h2 += 12;
      if (p2 === "AM" && h2 === 12) h2 = 0;

      startHour = h1;
      startMinute = m1;
      endHour = h2;
      endMinute = m2;
    } else if (singleMatch) {
      let h = parseInt(singleMatch[1], 10);
      const m = parseInt(singleMatch[2], 10);
      const p = singleMatch[3]?.toUpperCase();

      if (p === "PM" && h < 12) h += 12;
      if (p === "AM" && h === 12) h = 0;

      startHour = h;
      startMinute = m;
      endHour = (startHour + 2) % 24;
      endMinute = startMinute;
    }

    const pad = (n: number) => String(n).padStart(2, "0");
    const startStr = `${cleanDate}T${pad(startHour)}${pad(startMinute)}00`;
    const endStr = `${cleanDate}T${pad(endHour)}${pad(endMinute)}00`;
    return { start: startStr, end: endStr };
  };

  const downloadIcsFile = (event: EventModel) => {
    const { start, end } = parseIcsDateTime(event.date, event.time);
    
    // Escapes summary, location, description values according to RFC 5545
    const escapeText = (str: string) => {
      return (str || "")
        .replace(/\\/g, "\\\\")
        .replace(/,/g, "\\,")
        .replace(/;/g, "\\;")
        .replace(/\n/g, "\\n");
    };

    const titleEscaped = escapeText(event.title);
    const descEscaped = escapeText(event.description);
    const locEscaped = escapeText(event.location);
    const organizerEscaped = escapeText(event.organizer || "AURA Ethiopia");

    const icsLines = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//AURA Ethiopia//Event Calendar//EN",
      "CALSCALE:GREGORIAN",
      "METHOD:PUBLISH",
      "BEGIN:VEVENT",
      `UID:aura-event-${event.id}@aura.ethiopia`,
      `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, "").split(".")[0]}Z`,
      `DTSTART:${start}`,
      `DTEND:${end}`,
      `SUMMARY:${titleEscaped}`,
      `DESCRIPTION:${descEscaped}`,
      `LOCATION:${locEscaped}`,
      `ORGANIZER;CN=${organizerEscaped}:MAILTO:noreply@aura.et`,
      "END:VEVENT",
      "END:VCALENDAR"
    ];

    const icsString = icsLines.join("\r\n");
    const blob = new Blob([icsString], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `${event.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.ics`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    showSuccess(`Calendar file for "${event.title}" downloaded!`);
  };

  // Search & Tag Filter application
  const filteredEvents = events.filter(evt => {
    const matchesSearch = evt.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          evt.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          evt.location.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesTag = selectedCategory === "All" || evt.tag === selectedCategory;
    return matchesSearch && matchesTag;
  });

  const featuredEvent = events.find(e => e.featured) || events[0];

  return (
    <div className="min-h-screen bg-[#fafafb] text-[#121214] font-sans antialiased flex flex-col">
      {/* Header Navigation */}
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-zinc-100 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-8">
          <div className="text-2xl font-black tracking-tighter flex items-center gap-2 cursor-pointer" onClick={() => setActiveTab("explore")}>
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold text-base shadow-md shadow-indigo-200">
              A
            </div>
            <span>AURA</span>
          </div>
          
          <nav className="hidden md:flex gap-6 text-sm font-semibold">
            <button
              onClick={() => setActiveTab("explore")}
              className={`pb-1 transition-all cursor-pointer ${activeTab === "explore" ? "text-zinc-900 border-b-2 border-indigo-600" : "text-zinc-500 hover:text-zinc-900"}`}
            >
              Explore
            </button>
            <button
              onClick={() => setActiveTab("communities")}
              className={`pb-1 transition-all cursor-pointer ${activeTab === "communities" ? "text-zinc-900 border-b-2 border-indigo-600" : "text-zinc-500 hover:text-zinc-900"}`}
            >
              Communities
            </button>
            <button
              onClick={() => setActiveTab("organizer")}
              className={`pb-1 transition-all cursor-pointer ${activeTab === "organizer" ? "text-zinc-900 border-b-2 border-indigo-600" : "text-zinc-500 hover:text-zinc-900"}`}
            >
              Organizer Dashboard
            </button>
            <button
              onClick={() => setActiveTab("my-tickets")}
              className={`pb-1 transition-all cursor-pointer ${activeTab === "my-tickets" ? "text-zinc-900 border-b-2 border-indigo-600" : "text-zinc-500 hover:text-zinc-900"}`}
            >
              My Tickets
            </button>
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative hidden sm:block">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-zinc-400" />
            <input
              type="text"
              placeholder="Search events, organizers..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-zinc-100 border-none rounded-full py-2 pl-9 pr-4 text-xs w-64 focus:ring-1 focus:ring-indigo-600 outline-none"
            />
          </div>

          <button
            onClick={() => setIsCreatingEvent(true)}
            className="bg-zinc-900 hover:bg-zinc-800 text-white px-4 py-2 rounded-full text-xs font-bold transition-all flex items-center gap-1 shadow-sm cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Create Event</span>
          </button>

          {/* User profile identifier circle */}
          <div className="w-8 h-8 rounded-full border-2 border-white shadow-sm overflow-hidden bg-gradient-to-tr from-indigo-500 to-purple-400 flex items-center justify-center text-white font-extrabold text-[10px]">
            AS
          </div>
        </div>
      </header>

      {/* Success/Error Toasts */}
      {successToast && (
        <div className="fixed bottom-6 right-6 z-50 bg-zinc-900 text-white text-xs px-4 py-3 rounded-xl shadow-xl flex items-center gap-3 border border-zinc-800 animate-slide-in">
          <div className="w-2 h-2 bg-emerald-500 rounded-full animate-ping"></div>
          <span>{successToast}</span>
        </div>
      )}
      {errorToast && (
        <div className="fixed bottom-6 right-6 z-50 bg-red-900 text-white text-xs px-4 py-3 rounded-xl shadow-xl flex items-center gap-3 border border-red-800 animate-slide-in">
          <div className="w-2 h-2 bg-red-500 rounded-full"></div>
          <span>{errorToast}</span>
        </div>
      )}

      {/* Main Content Areas */}
      <main className="flex-1 p-6 md:p-8 max-w-7xl mx-auto w-full">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-zinc-500 font-medium text-xs font-mono">Connecting to AURA full-stack databases...</p>
          </div>
        ) : activeTab === "explore" ? (
          /* EXPLORE TAB: MAIN BENTO GRID */
          <div className="space-y-6">
            {/* Search/Tag Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-black tracking-tight text-zinc-900 font-display">Discover Exclusive Events</h1>
                <p className="text-zinc-500 text-xs">Curated gatherings, mixers, and masterclasses in Ethiopia.</p>
              </div>

              {/* Category Filter Strip */}
              <div className="flex flex-wrap gap-2">
                {["All", "Tech", "Startup", "Fintech", "Design"].map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`text-xs font-bold px-4 py-2 rounded-full transition-all cursor-pointer ${
                      selectedCategory === cat
                        ? "bg-indigo-600 text-white shadow-sm shadow-indigo-100"
                        : "bg-white hover:bg-zinc-50 text-zinc-600 border border-zinc-200"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Bento Grid */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
              
              {/* Featured Event Card (col-span-8) */}
              {featuredEvent && (
                <div
                  className="col-span-1 md:col-span-8 bg-zinc-950 rounded-3xl relative overflow-hidden group min-h-[380px] flex flex-col justify-end p-8 bento-grid-item shadow-md"
                  id={`featured-${featuredEvent.id}`}
                >
                  {/* Background overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-black/20 z-10"></div>
                  
                  {/* Visual Background image (mock or preset) */}
                  <div 
                    className="absolute inset-0 bg-cover bg-center transition-all duration-700 group-hover:scale-105"
                    style={{ backgroundImage: `url('https://images.unsplash.com/photo-1540575861501-7cf05a4b125a?q=80&w=2070&auto=format&fit=crop')` }}
                  ></div>

                  {/* Top Tags */}
                  <div className="absolute top-6 left-6 z-20 flex gap-2">
                    <span className="bg-white/20 backdrop-blur-md text-white text-[10px] px-3 py-1 rounded-full uppercase tracking-widest font-black">
                      Featured
                    </span>
                    <span className="bg-indigo-500 text-white text-[10px] px-3 py-1 rounded-full uppercase tracking-widest font-black">
                      {featuredEvent.tag}
                    </span>
                    <span className="bg-zinc-900/80 backdrop-blur-md text-emerald-400 text-[10px] px-3 py-1 rounded-full uppercase tracking-widest font-bold font-mono">
                      {featuredEvent.price > 0 ? `${featuredEvent.price} ETB` : "FREE RSVP"}
                    </span>
                  </div>

                  {/* Content */}
                  <div className="relative z-20 max-w-xl">
                    <div className="flex items-center gap-2 text-indigo-400 font-mono text-[10px] font-bold uppercase tracking-widest mb-2">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>{featuredEvent.date}</span>
                      <span>•</span>
                      <MapPin className="w-3.5 h-3.5" />
                      <span>{featuredEvent.location}</span>
                    </div>
                    
                    <h2 className="text-white text-3xl md:text-4xl font-extrabold tracking-tight mb-3">
                      {featuredEvent.title}
                    </h2>
                    
                    <p className="text-zinc-300 text-xs line-clamp-2 mb-5">
                      {featuredEvent.description}
                    </p>

                    <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                      <button
                        onClick={() => setSelectedEvent(featuredEvent)}
                        className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs px-6 py-3 rounded-xl font-bold transition-all shadow-lg shadow-indigo-900/20 text-center cursor-pointer"
                      >
                        Register & View Details
                      </button>
                      <button
                        onClick={() => handleShare(featuredEvent)}
                        className="bg-zinc-800/80 hover:bg-zinc-700/80 text-white p-3 rounded-xl border border-zinc-700/50 cursor-pointer transition-all flex items-center justify-center h-10 w-10 sm:h-auto sm:w-auto"
                        title="Share Event"
                      >
                        <Send className="w-4 h-4 text-zinc-300" />
                      </button>
                      <div className="flex -space-x-2">
                        <div className="w-7 h-7 rounded-full border-2 border-zinc-950 bg-indigo-200 text-indigo-800 text-[9px] font-black flex items-center justify-center">A</div>
                        <div className="w-7 h-7 rounded-full border-2 border-zinc-950 bg-emerald-200 text-emerald-800 text-[9px] font-black flex items-center justify-center">S</div>
                        <div className="w-7 h-7 rounded-full border-2 border-zinc-950 bg-purple-200 text-purple-800 text-[9px] font-black flex items-center justify-center">Y</div>
                        <span className="text-zinc-400 text-[11px] flex items-center ml-3 font-semibold">
                          +{featuredEvent.registeredCount} attending
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Calendar Agenda Sidebar (col-span-4) */}
              <div className="col-span-1 md:col-span-4 bg-white border border-zinc-100 shadow-sm rounded-3xl p-6 flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="font-extrabold text-sm text-zinc-900 font-display">Upcoming Gatherings</h3>
                    <span className="text-zinc-400 text-[10px] font-mono tracking-widest uppercase">October 2026</span>
                  </div>

                  <div className="space-y-4">
                    {events.slice(1, 4).map((evt) => {
                      const dayNumber = evt.date.split("-")[2] || "18";
                      return (
                        <div
                          key={evt.id}
                          onClick={() => setSelectedEvent(evt)}
                          className="flex gap-4 p-2 hover:bg-zinc-50 rounded-2xl transition-all cursor-pointer group animate-fade-in"
                        >
                          <div className="w-12 h-12 bg-indigo-50 group-hover:bg-indigo-100 rounded-xl flex flex-col items-center justify-center flex-shrink-0 transition-colors">
                            <span className="text-[9px] font-black text-indigo-400 uppercase">OCT</span>
                            <span className="text-base font-black text-indigo-700 leading-none">{dayNumber}</span>
                          </div>
                          <div className="overflow-hidden">
                            <h4 className="text-xs font-bold text-zinc-900 truncate group-hover:text-indigo-600 transition-colors">{evt.title}</h4>
                            <p className="text-[10px] text-zinc-400 truncate mt-0.5">{evt.time} • {evt.location.split(",")[0]}</p>
                            <span className="inline-block bg-zinc-100 text-[9px] text-zinc-500 px-2 py-0.5 rounded-full font-bold uppercase mt-1">
                              {evt.price > 0 ? `${evt.price} ETB` : "Free"}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-4 border-t border-zinc-100 mt-4 flex items-center justify-between">
                  <span className="text-[10px] text-zinc-400 font-medium font-mono">AURA Automated Sync</span>
                  <button onClick={() => setActiveTab("organizer")} className="text-indigo-600 text-[10px] font-bold flex items-center gap-1 hover:underline cursor-pointer">
                    <span>Manage all</span>
                    <ChevronRight className="w-3 h-3" />
                  </button>
                </div>
              </div>

              {/* Chapa Payment Integration Widget (col-span-4) */}
              <div className="col-span-1 md:col-span-4 bg-emerald-50/50 border border-emerald-100/60 rounded-3xl p-6 flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center text-white shadow-sm">
                      <CheckCircle className="w-4 h-4 text-white" />
                    </div>
                    <div>
                      <span className="text-[9px] font-black text-emerald-600 uppercase tracking-widest font-mono">Payment Active</span>
                      <h4 className="text-xs font-extrabold text-emerald-950">Chapa Gateway Secured</h4>
                    </div>
                  </div>
                  <div className="bg-emerald-100 text-emerald-800 text-[9px] font-black px-2 py-1 rounded-full font-mono">ETB ONLY</div>
                </div>

                <p className="text-[11px] text-emerald-800/80 my-4 leading-relaxed font-medium">
                  Complete real-time ticketing with Chapa payment processing. Every transaction is authorized on the backend before tickets and QR keys are distributed.
                </p>

                <div className="bg-white/70 border border-emerald-100 rounded-2xl p-3 flex items-center justify-between text-[11px]">
                  <span className="font-semibold text-emerald-950 flex items-center gap-1.5">
                    <SlidersHorizontal className="w-3.5 h-3.5 text-emerald-600" />
                    Simulation Webhook
                  </span>
                  <span className="font-mono text-emerald-700 font-bold uppercase text-[9px] bg-emerald-100/60 px-2 py-0.5 rounded">Active</span>
                </div>
              </div>

              {/* Trending Communities (col-span-4) */}
              <div className="col-span-1 md:col-span-4 bg-zinc-100 rounded-3xl p-6 flex flex-col justify-between">
                <div>
                  <h3 className="font-extrabold text-sm text-zinc-900 mb-4 font-display">Featured Hubs</h3>
                  <div className="space-y-3">
                    {communities.slice(0, 2).map((comm) => (
                      <div key={comm.id} className="flex items-center justify-between bg-white/50 hover:bg-white rounded-2xl p-2.5 transition-all">
                        <div className="flex items-center gap-2.5 overflow-hidden">
                          <div className="w-8 h-8 bg-gradient-to-tr from-indigo-500 to-indigo-700 rounded-full flex items-center justify-center text-white font-extrabold text-xs flex-shrink-0">
                            {comm.name[0]}
                          </div>
                          <div className="overflow-hidden">
                            <span className="block text-xs font-bold text-zinc-900 truncate">{comm.name}</span>
                            <span className="text-[10px] text-zinc-400 font-mono">{comm.membersCount} members</span>
                          </div>
                        </div>
                        <button
                          onClick={() => handleJoinCommunity(comm.id)}
                          className={`text-[10px] font-bold px-3 py-1.5 rounded-full transition-all cursor-pointer ${
                            comm.isJoined
                              ? "bg-zinc-900 text-white"
                              : "border border-zinc-300 text-zinc-700 hover:bg-zinc-50"
                          }`}
                        >
                          {comm.isJoined ? "Joined" : "Join"}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <button onClick={() => setActiveTab("communities")} className="text-zinc-500 hover:text-zinc-900 text-[10px] font-bold flex items-center gap-1 justify-center mt-3 pt-3 border-t border-zinc-200/50 cursor-pointer">
                  <span>Explore all communities</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Stats Hub (col-span-4) */}
              <div className="col-span-1 md:col-span-4 bg-white border border-zinc-100 shadow-sm rounded-3xl p-6 flex flex-col justify-between">
                <div>
                  <span className="text-[9px] font-black text-zinc-400 uppercase tracking-widest font-mono">Platform Revenue</span>
                  <div className="flex items-baseline gap-2 mt-1">
                    <h2 className="text-3xl font-black text-zinc-900 font-display">
                      {analytics.totalRevenue.toLocaleString()}
                    </h2>
                    <span className="text-xs font-bold text-zinc-400 font-mono">ETB</span>
                  </div>
                  <span className="text-[10px] text-emerald-500 font-bold flex items-center gap-0.5 mt-0.5">
                    <TrendingUp className="w-3.5 h-3.5" />
                    <span>↑ 18.4% this cycle</span>
                  </span>
                </div>

                {/* Simple simulated CSS chart layout */}
                <div className="flex items-end gap-1.5 h-16 mt-4">
                  <div className="flex-1 bg-zinc-50 hover:bg-indigo-50 h-[30%] rounded-t-lg transition-all" title="July 1"></div>
                  <div className="flex-1 bg-zinc-100 hover:bg-indigo-50 h-[45%] rounded-t-lg transition-all" title="July 2"></div>
                  <div className="flex-1 bg-zinc-50 hover:bg-indigo-50 h-[25%] rounded-t-lg transition-all" title="July 3"></div>
                  <div className="flex-1 bg-zinc-100 hover:bg-indigo-50 h-[60%] rounded-t-lg transition-all" title="July 4"></div>
                  <div className="flex-1 bg-zinc-50 hover:bg-indigo-50 h-[50%] rounded-t-lg transition-all" title="July 5"></div>
                  <div className="flex-1 bg-indigo-600 h-[85%] rounded-t-lg shadow-sm" title="July 6 (Peak)"></div>
                  <div className="flex-1 bg-zinc-100 hover:bg-indigo-50 h-[40%] rounded-t-lg transition-all" title="July 7"></div>
                </div>

                <div className="text-[9px] text-zinc-400 font-mono flex justify-between mt-2 pt-2 border-t border-zinc-100">
                  <span>Tickets issued: {analytics.totalRegistrations}</span>
                  <span>Check-ins: {analytics.totalCheckedIn}</span>
                </div>
              </div>

            </div>

            {/* Subgrid of other available events */}
            <div className="mt-8 space-y-4">
              <h3 className="text-lg font-black tracking-tight text-zinc-900 font-display">Explore Other Occasions</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
                {filteredEvents.map((evt) => (
                  <div
                    key={evt.id}
                    onClick={() => setSelectedEvent(evt)}
                    className="bg-white border border-zinc-100 hover:border-zinc-200 shadow-sm hover:shadow-md rounded-2xl p-5 cursor-pointer transition-all flex flex-col justify-between h-[200px]"
                  >
                    <div>
                      <div className="flex justify-between items-start gap-2 mb-2">
                        <div className="flex items-center gap-1.5">
                          <span className="bg-zinc-100 text-zinc-700 text-[9px] px-2.5 py-1 rounded-full font-bold uppercase tracking-wider">
                            {evt.tag}
                          </span>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleShare(evt);
                            }}
                            className="p-1 rounded-full bg-zinc-50 hover:bg-zinc-100 text-zinc-500 hover:text-zinc-900 border border-zinc-200 cursor-pointer transition-all"
                            title="Share Event"
                          >
                            <Send className="w-3 h-3 animate-pulse" />
                          </button>
                        </div>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded font-mono ${evt.price > 0 ? "text-indigo-600 bg-indigo-50" : "text-emerald-600 bg-emerald-50"}`}>
                          {evt.price > 0 ? `${evt.price} ETB` : "FREE"}
                        </span>
                      </div>
                      <h4 className="text-sm font-extrabold text-zinc-900 group-hover:text-indigo-600 line-clamp-2">{evt.title}</h4>
                      <p className="text-[11px] text-zinc-400 font-medium flex items-center gap-1 mt-2">
                        <Calendar className="w-3.5 h-3.5" />
                        {evt.date}
                      </p>
                    </div>

                    <div className="flex justify-between items-center pt-3 border-t border-zinc-100 mt-2">
                      <span className="text-[10px] text-zinc-500 font-semibold">{evt.location.split(",")[0]}</span>
                      <span className="text-[10px] text-indigo-600 font-extrabold flex items-center gap-0.5">
                        <span>RSVP</span>
                        <ArrowRight className="w-3 h-3" />
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : activeTab === "communities" ? (
          /* COMMUNITIES TAB VIEW */
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-black tracking-tight text-zinc-900 font-display">Local Developer & Creative Communities</h1>
              <p className="text-zinc-500 text-xs">Join active channels, broadcast announcements, and follow organizers.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {communities.map((comm) => (
                <div key={comm.id} className="bg-white border border-zinc-100 rounded-3xl p-6 shadow-sm flex flex-col justify-between min-h-[250px]">
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center font-black text-lg">
                        {comm.name[0]}
                      </div>
                      <button
                        onClick={() => handleJoinCommunity(comm.id)}
                        className={`text-xs font-bold px-4 py-2 rounded-full transition-all cursor-pointer ${
                          comm.isJoined
                            ? "bg-zinc-900 text-white"
                            : "border border-zinc-300 text-zinc-700 hover:bg-zinc-50"
                        }`}
                      >
                        {comm.isJoined ? "Following" : "Follow Community"}
                      </button>
                    </div>

                    <h3 className="text-base font-extrabold text-zinc-900 mb-1">{comm.name}</h3>
                    <p className="text-zinc-400 text-xs leading-relaxed mb-4">{comm.description}</p>
                    <span className="text-[11px] bg-zinc-100 px-3 py-1 rounded-full text-zinc-600 font-bold font-mono">
                      {comm.membersCount} followers
                    </span>
                  </div>

                  {/* Announcement subpanel */}
                  {comm.isJoined && (
                    <div className="mt-5 pt-4 border-t border-zinc-100">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-[10px] font-black text-indigo-600 uppercase tracking-wider flex items-center gap-1">
                          <MessageSquare className="w-3.5 h-3.5" />
                          Announcements ({comm.announcements?.length || 0})
                        </span>
                        <button
                          onClick={() => setSelectedCommunityForAnn(comm.id)}
                          className="text-[10px] text-zinc-500 hover:text-zinc-900 font-bold cursor-pointer"
                        >
                          + New Broadcast
                        </button>
                      </div>

                      <div className="space-y-2 max-h-[120px] overflow-y-auto pr-1">
                        {comm.announcements && comm.announcements.length > 0 ? (
                          comm.announcements.map((ann) => (
                            <div key={ann.id} className="bg-zinc-50 p-2.5 rounded-xl border border-zinc-100 text-[11px]">
                              <div className="flex justify-between font-bold text-zinc-800">
                                <span>{ann.title}</span>
                                <span className="text-[9px] text-zinc-400 font-mono">{ann.date}</span>
                              </div>
                              <p className="text-zinc-500 mt-0.5 leading-relaxed">{ann.content}</p>
                            </div>
                          ))
                        ) : (
                          <p className="text-[10px] text-zinc-400 italic">No broadcasts recorded yet.</p>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Create Announcement Modal block if community selected */}
            {selectedCommunityForAnn && (
              <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
                <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl relative border border-zinc-100">
                  <button
                    onClick={() => setSelectedCommunityForAnn(null)}
                    className="absolute top-4 right-4 text-zinc-400 hover:text-zinc-950"
                  >
                    <X className="w-5 h-5" />
                  </button>

                  <h3 className="text-lg font-black tracking-tight text-zinc-900 mb-2 font-display">Broadcast Announcement</h3>
                  <p className="text-zinc-400 text-xs mb-4">Your message will be sent to all verified followers of this community.</p>

                  <form onSubmit={handleCreateAnnouncement} className="space-y-4">
                    <div>
                      <label className="block text-[10px] font-black uppercase text-zinc-400 mb-1">Announcement Title</label>
                      <input
                        type="text"
                        placeholder="Urgent details..."
                        value={communityAnnounceTitle}
                        onChange={(e) => setCommunityAnnounceTitle(e.target.value)}
                        className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-2.5 text-xs focus:ring-1 focus:ring-indigo-600 outline-none"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-black uppercase text-zinc-400 mb-1">Message Content</label>
                      <textarea
                        rows={4}
                        placeholder="Provide details about schedules, venues or releases..."
                        value={communityAnnounceContent}
                        onChange={(e) => setCommunityAnnounceContent(e.target.value)}
                        className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-2.5 text-xs focus:ring-1 focus:ring-indigo-600 outline-none"
                        required
                      ></textarea>
                    </div>

                    <button
                      type="submit"
                      className="w-full bg-indigo-600 text-white rounded-xl py-3 text-xs font-bold hover:bg-indigo-500 shadow-lg shadow-indigo-100 transition-all cursor-pointer"
                    >
                      Broadcast Now
                    </button>
                  </form>
                </div>
              </div>
            )}
          </div>
        ) : activeTab === "organizer" ? (
          /* ORGANIZER DASHBOARD */
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-black tracking-tight text-zinc-900 font-display">Organizer Command Station</h1>
              <p className="text-zinc-500 text-xs">Monitor ticket sales, verify Chapa logs, approve requests, and manage check-ins.</p>
            </div>

            {/* Quick stats ribbon */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-white border border-zinc-100 rounded-2xl p-5 shadow-sm">
                <span className="text-[10px] text-zinc-400 font-mono font-bold uppercase tracking-wider">Gross Income</span>
                <h3 className="text-2xl font-black text-zinc-900 mt-1 font-display">
                  {analytics.totalRevenue.toLocaleString()} <span className="text-xs font-semibold text-zinc-400 font-mono">ETB</span>
                </h3>
              </div>
              <div className="bg-white border border-zinc-100 rounded-2xl p-5 shadow-sm">
                <span className="text-[10px] text-zinc-400 font-mono font-bold uppercase tracking-wider">Verified Guests</span>
                <h3 className="text-2xl font-black text-zinc-900 mt-1 font-display">
                  {analytics.totalRegistrations}
                </h3>
              </div>
              <div className="bg-white border border-zinc-100 rounded-2xl p-5 shadow-sm">
                <span className="text-[10px] text-zinc-400 font-mono font-bold uppercase tracking-wider">Checked In</span>
                <h3 className="text-2xl font-black text-zinc-900 mt-1 font-display text-indigo-600">
                  {analytics.totalCheckedIn}
                </h3>
              </div>
              <div className="bg-white border border-zinc-100 rounded-2xl p-5 shadow-sm">
                <span className="text-[10px] text-zinc-400 font-mono font-bold uppercase tracking-wider">Attendance Rate</span>
                <h3 className="text-2xl font-black text-zinc-900 mt-1 font-display">
                  {analytics.totalRegistrations > 0
                    ? `${Math.round((analytics.totalCheckedIn / analytics.totalRegistrations) * 100)}%`
                    : "0%"}
                </h3>
              </div>
            </div>

            {/* QR Check-in control banner */}
            <div className="bg-zinc-900 border border-zinc-800 text-white rounded-3xl p-6 flex flex-col md:flex-row items-center justify-between gap-4 shadow-xl">
              <div className="flex items-center gap-4 text-center md:text-left">
                <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
                  <QrCode className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-extrabold text-sm text-zinc-100 font-display">Live QR Code Check-in Scanner</h3>
                  <p className="text-zinc-400 text-xs">Verify tickets, scan digital passes instantly, and hear real-time sound updates.</p>
                </div>
              </div>
              <button
                onClick={() => setIsScanningActive(!isScanningActive)}
                className={`w-full md:w-auto px-6 py-3 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-2 ${
                  isScanningActive
                    ? "bg-red-600 hover:bg-red-500 text-white"
                    : "bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-900/30"
                }`}
              >
                {isScanningActive ? (
                  <>
                    <X className="w-4 h-4" />
                    <span>Close Live Scanner</span>
                  </>
                ) : (
                  <>
                    <Camera className="w-4 h-4" />
                    <span>Open QR Scanner</span>
                  </>
                )}
              </button>
            </div>

            {isScanningActive && (
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 animate-slide-in">
                {/* Live Camera/Scanner Simulation box (col-span-5) */}
                <div className="col-span-1 md:col-span-5 bg-zinc-950 border border-zinc-800 rounded-3xl p-6 text-white relative overflow-hidden flex flex-col justify-between min-h-[350px]">
                  {/* Glowing Laser Scan animation line */}
                  <div className="absolute left-0 right-0 h-[3px] bg-emerald-500 shadow-lg shadow-emerald-500/80 animate-pulse z-20" style={{
                    animation: "scanLine 2.5s ease-in-out infinite",
                    top: "50%",
                  }}></div>
                  
                  <style>{`
                    @keyframes scanLine {
                      0% { top: 10%; opacity: 0.8; }
                      50% { top: 85%; opacity: 0.8; }
                      100% { top: 10%; opacity: 0.8; }
                    }
                  `}</style>

                  <div className="flex justify-between items-center z-10">
                    <span className="text-[10px] font-black uppercase text-emerald-400 bg-emerald-950/80 px-2.5 py-1 rounded border border-emerald-800/40 font-mono tracking-widest animate-pulse">
                      ● Active Scanner Stream
                    </span>
                    <Volume2 className="w-4 h-4 text-zinc-500" />
                  </div>

                  {/* QR target reticle frame */}
                  <div className="my-6 mx-auto w-40 h-40 border-2 border-dashed border-zinc-700 rounded-3xl flex items-center justify-center relative bg-zinc-900/50">
                    <div className="absolute top-2 left-2 w-4 h-4 border-t-2 border-l-2 border-emerald-400"></div>
                    <div className="absolute top-2 right-2 w-4 h-4 border-t-2 border-r-2 border-emerald-400"></div>
                    <div className="absolute bottom-2 left-2 w-4 h-4 border-b-2 border-l-2 border-emerald-400"></div>
                    <div className="absolute bottom-2 right-2 w-4 h-4 border-b-2 border-r-2 border-emerald-400"></div>
                    
                    <QrCode className="w-16 h-16 text-zinc-600 animate-pulse" />
                  </div>

                  <div className="space-y-3 z-10">
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        placeholder="Enter registration/ticket ID manually..."
                        value={scannedTicketId}
                        onChange={(e) => setScannedTicketId(e.target.value)}
                        className="flex-1 bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            handleQRScanCheckIn(scannedTicketId);
                          }
                        }}
                      />
                      <button
                        onClick={() => handleQRScanCheckIn(scannedTicketId)}
                        className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition-all cursor-pointer"
                      >
                        Submit
                      </button>
                    </div>
                    <p className="text-[10px] text-zinc-500 text-center font-mono">
                      Accepts barcode numbers, txn references, or registered guest UUIDs.
                    </p>
                  </div>
                </div>

                {/* Queue of Tickets Eligible for Simulation scanning (col-span-7) */}
                <div className="col-span-1 md:col-span-7 bg-white border border-zinc-100 rounded-3xl p-6 flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-center mb-4">
                      <div>
                        <h4 className="font-extrabold text-sm text-zinc-950">Verify / Scan Simulator Queue</h4>
                        <p className="text-zinc-400 text-xs">Simulate camera scan triggers instantly with these verified tickets.</p>
                      </div>
                      <span className="text-[10px] font-mono font-bold bg-indigo-50 text-indigo-700 px-2.5 py-1 rounded">
                        {registrations.filter(r => r.status === "verified" && !r.checkedIn).length} Unscanned
                      </span>
                    </div>

                    <div className="space-y-3.5 max-h-[240px] overflow-y-auto pr-1">
                      {registrations
                        .filter(reg => reg.status === "verified" && !reg.checkedIn)
                        .map((reg) => {
                          const eventObj = events.find(e => e.id === reg.eventId);
                          return (
                            <div
                              key={reg.id}
                              className="bg-zinc-50 hover:bg-zinc-100/80 p-3.5 rounded-2xl border border-zinc-100 flex items-center justify-between gap-3 transition-all"
                            >
                              <div className="overflow-hidden">
                                <span className="font-bold text-xs text-zinc-900 block truncate">{reg.name}</span>
                                <span className="text-[10px] text-zinc-400 block truncate font-mono">
                                  {eventObj?.title || "Event"} • Ticket: {reg.id}
                                </span>
                              </div>
                              <button
                                onClick={() => handleQRScanCheckIn(reg.id)}
                                className="bg-emerald-500 hover:bg-emerald-600 text-white text-[10px] font-bold px-3 py-2 rounded-xl transition-all flex items-center gap-1 cursor-pointer"
                              >
                                <QrCode className="w-3.5 h-3.5" />
                                <span>Simulate Scan</span>
                              </button>
                            </div>
                          );
                        })}

                      {registrations.filter(r => r.status === "verified" && !r.checkedIn).length === 0 && (
                        <div className="py-8 text-center text-zinc-400 italic text-xs">
                          All registered tickets are checked in or no tickets available.
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-zinc-100 text-[10px] text-zinc-400 text-center font-mono flex items-center justify-center gap-1.5">
                    <span>Double beep synthetic chime is played upon verified scan confirmation</span>
                  </div>
                </div>
              </div>
            )}

            {/* Bottom Panel containing Guest List & Chapa Payments Logger */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Guest Check-In List (col-span-8) */}
              <div className="col-span-1 lg:col-span-8 bg-white border border-zinc-100 rounded-3xl p-6 shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                  <div>
                    <h3 className="font-extrabold text-sm text-zinc-900 font-display">Guest Registrations Database</h3>
                    <p className="text-zinc-400 text-xs">Verify ticket statuses, check answers, and trigger manual check-in.</p>
                  </div>
                  <div className="relative">
                    <Search className="absolute left-3 top-2.5 w-4 h-4 text-zinc-400" />
                    <input
                      type="text"
                      placeholder="Search guests by name..."
                      value={guestSearchQuery}
                      onChange={(e) => setGuestSearchQuery(e.target.value)}
                      className="bg-zinc-50 border border-zinc-200 rounded-full py-2 pl-9 pr-4 text-xs w-52 focus:ring-1 focus:ring-indigo-600 outline-none"
                    />
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-zinc-100 text-[10px] font-black text-zinc-400 uppercase tracking-widest">
                        <th className="py-3">Guest Details</th>
                        <th className="py-3">Event Ref</th>
                        <th className="py-3">Chapa Status</th>
                        <th className="py-3">Check-in Status</th>
                        <th className="py-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-50 text-xs">
                      {registrations
                        .filter(reg => reg.name.toLowerCase().includes(guestSearchQuery.toLowerCase()))
                        .map((reg) => {
                          const eventObj = events.find(e => e.id === reg.eventId);
                          return (
                            <tr key={reg.id} className="hover:bg-zinc-50/50">
                              <td className="py-4">
                                <span className="font-bold text-zinc-900 block">{reg.name}</span>
                                <span className="text-[10px] text-zinc-400">{reg.email} • {reg.phone}</span>
                              </td>
                              <td className="py-4">
                                <span className="font-semibold text-zinc-700 truncate block max-w-[120px]" title={eventObj?.title || ""}>
                                  {eventObj?.title || "Unknown Event"}
                                </span>
                                <span className="text-[10px] text-zinc-400 font-mono">{reg.txnRef}</span>
                              </td>
                              <td className="py-4">
                                <span className={`inline-block text-[9px] px-2 py-0.5 rounded-full font-bold uppercase ${
                                  reg.status === "verified"
                                    ? "bg-emerald-50 text-emerald-700 border border-emerald-100"
                                    : reg.status === "pending"
                                    ? "bg-amber-50 text-amber-700 border border-amber-100"
                                    : "bg-red-50 text-red-700"
                                }`}>
                                  {reg.status}
                                </span>
                              </td>
                              <td className="py-4">
                                {reg.checkedIn ? (
                                  <div className="text-[10px] text-indigo-600 font-bold flex items-center gap-1">
                                    <CheckCircle className="w-3.5 h-3.5" />
                                    <span>In ({reg.checkInTime ? new Date(reg.checkInTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : "Yes"})</span>
                                  </div>
                                ) : (
                                  <span className="text-zinc-400 text-[10px]">Absent</span>
                                )}
                              </td>
                              <td className="py-4 text-right">
                                {reg.status === "verified" && !reg.checkedIn ? (
                                  <button
                                    onClick={() => handleManualCheckIn(reg.id)}
                                    className="bg-indigo-600 hover:bg-indigo-500 text-white text-[10px] font-bold px-3 py-1.5 rounded-lg transition-all cursor-pointer"
                                  >
                                    Check In
                                  </button>
                                ) : reg.checkedIn ? (
                                  <span className="text-[10px] text-zinc-400 font-mono">Checked</span>
                                ) : (
                                  <span className="text-[10px] text-amber-500 font-semibold font-mono">Awaiting Payment</span>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Chapa Payment Logs (col-span-4) */}
              <div className="col-span-1 lg:col-span-4 bg-zinc-900 border border-zinc-800 rounded-3xl p-6 text-white flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-center mb-6">
                    <div>
                      <h3 className="font-extrabold text-sm text-zinc-100 font-display">Chapa Audit Stream</h3>
                      <p className="text-zinc-500 text-[10px]">Secure, verified webhook transaction history.</p>
                    </div>
                    <Lock className="w-4 h-4 text-emerald-500" />
                  </div>

                  <div className="space-y-4 max-h-[300px] overflow-y-auto pr-1">
                    {analytics.transactions.map((tx) => (
                      <div key={tx.id} className="bg-zinc-950 p-3.5 rounded-2xl border border-zinc-800 text-[11px] space-y-1">
                        <div className="flex justify-between font-bold text-zinc-200">
                          <span>{tx.name}</span>
                          <span className="text-emerald-400 font-mono">+{tx.amount} {tx.currency}</span>
                        </div>
                        <p className="text-zinc-500 text-[10px] truncate">{tx.reference}</p>
                        <div className="flex justify-between text-[9px] text-zinc-400 font-mono pt-1 border-t border-zinc-900">
                          <span>{tx.chapaTxId}</span>
                          <span>{tx.verifiedAt ? new Date(tx.verifiedAt).toLocaleDateString() : ""}</span>
                        </div>
                      </div>
                    ))}
                    {analytics.transactions.length === 0 && (
                      <p className="text-zinc-500 text-xs italic">No transactions captured yet.</p>
                    )}
                  </div>
                </div>

                <div className="pt-4 border-t border-zinc-800 text-center text-[10px] text-zinc-500 font-mono">
                  MD5 Webhook Payload verified
                </div>
              </div>

            </div>
          </div>
        ) : (
          /* MY TICKETS TAB VIEW */
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-black tracking-tight text-zinc-900 font-display">My Digital Wallet</h1>
              <p className="text-zinc-500 text-xs">Access your secured tickets and present barcode scanner codes at checkout.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {registrations
                .filter(r => r.email === "abenezersamson414@gmail.com")
                .map((reg) => {
                  const eventObj = events.find(e => e.id === reg.eventId);
                  return (
                    <div
                      key={reg.id}
                      onClick={() => setActiveTicket(reg)}
                      className="bg-white border border-zinc-100 hover:border-zinc-200 shadow-sm hover:shadow-md rounded-3xl p-6 cursor-pointer transition-all flex flex-col justify-between min-h-[220px]"
                    >
                      <div>
                        <div className="flex justify-between items-center mb-4">
                          <span className={`inline-block text-[9px] px-2.5 py-1 rounded-full font-bold uppercase ${
                            reg.status === "verified"
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-100"
                              : "bg-amber-50 text-amber-700 font-bold border border-amber-100"
                          }`}>
                            {reg.status === "verified" ? "Secured Ticket" : "Pending Approval"}
                          </span>
                          <span className="text-[10px] text-zinc-400 font-mono">{reg.txnRef}</span>
                        </div>

                        <h3 className="text-sm font-extrabold text-zinc-900 leading-snug">{eventObj?.title || "Exclusive Gathering"}</h3>
                        <p className="text-[11px] text-zinc-400 mt-1 flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" />
                          {eventObj?.date} • {eventObj?.time}
                        </p>
                        {eventObj && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              downloadIcsFile(eventObj);
                            }}
                            className="mt-3 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-[10px] font-bold px-3 py-1.5 rounded-xl border border-indigo-100 transition-all flex items-center gap-1.5 w-fit shadow-sm cursor-pointer"
                          >
                            <Calendar className="w-3.5 h-3.5" />
                            <span>Add to Calendar</span>
                          </button>
                        )}
                      </div>

                      <div className="pt-4 border-t border-zinc-100 mt-4 flex justify-between items-center">
                        <div>
                          <span className="text-[9px] text-zinc-400 uppercase block tracking-wider font-bold">Registered name</span>
                          <span className="text-xs font-bold text-zinc-800">{reg.name}</span>
                        </div>
                        <div className="w-10 h-10 bg-zinc-50 rounded-xl flex items-center justify-center text-zinc-600 border border-zinc-100">
                          <QrCode className="w-5 h-5 text-indigo-600" />
                        </div>
                      </div>
                    </div>
                  );
                })}

              {registrations.filter(r => r.email === "abenezersamson414@gmail.com").length === 0 && (
                <div className="col-span-full py-16 text-center text-zinc-400 italic text-xs">
                  You do not have any registered events yet. Go to explore to book!
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* EVENT DETAILS DRAWER / MODAL OVERLAY */}
      {selectedEvent && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 md:p-8 shadow-2xl relative border border-zinc-100 max-h-[90vh] overflow-y-auto my-8 animate-fade-in">
            <button
              onClick={() => setSelectedEvent(null)}
              className="absolute top-4 right-4 text-zinc-400 hover:text-zinc-950 bg-zinc-50 hover:bg-zinc-100 p-2 rounded-full transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <span className="bg-indigo-50 text-indigo-700 text-[10px] font-black px-3.5 py-1.5 rounded-full uppercase tracking-wider font-mono">
              {selectedEvent.tag}
            </span>

            <h2 className="text-2xl md:text-3xl font-extrabold text-zinc-950 mt-4 mb-2 tracking-tight leading-snug font-display">
              {selectedEvent.title}
            </h2>

            <div className="flex flex-wrap gap-4 text-xs font-semibold text-zinc-500 mb-6 border-b border-zinc-100 pb-4">
              <span className="flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-indigo-500" />
                {selectedEvent.date}
              </span>
              <span className="flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-indigo-500" />
                {selectedEvent.time}
              </span>
              <span className="flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-indigo-500" />
                {selectedEvent.location}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
              <div className="md:col-span-8 space-y-6">
                <div>
                  <h4 className="text-xs font-black uppercase text-zinc-400 mb-2">About The Event</h4>
                  <p className="text-zinc-600 text-xs leading-relaxed">{selectedEvent.description}</p>
                </div>

                {/* Agenda Timeline */}
                {selectedEvent.agenda && selectedEvent.agenda.length > 0 && (
                  <div>
                    <h4 className="text-xs font-black uppercase text-zinc-400 mb-3">Agenda</h4>
                    <div className="space-y-3">
                      {selectedEvent.agenda.map((ag, idx) => (
                        <div key={idx} className="flex gap-4 items-start text-xs">
                          <span className="font-mono text-indigo-600 font-bold bg-indigo-50 px-2.5 py-1 rounded">{ag.time}</span>
                          <span className="text-zinc-700 font-bold pt-1">{ag.title}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* FAQs */}
                {selectedEvent.faqs && selectedEvent.faqs.length > 0 && (
                  <div>
                    <h4 className="text-xs font-black uppercase text-zinc-400 mb-3">FAQs</h4>
                    <div className="space-y-3">
                      {selectedEvent.faqs.map((faq, idx) => (
                        <div key={idx} className="bg-zinc-50 p-4 rounded-2xl text-xs space-y-1">
                          <span className="font-extrabold text-zinc-900 block">Q: {faq.q}</span>
                          <span className="text-zinc-500 block leading-relaxed">A: {faq.a}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Sidebar Booking Column */}
              <div className="md:col-span-4 bg-zinc-50 rounded-2xl p-5 border border-zinc-100 flex flex-col justify-between h-fit gap-5">
                <div>
                  <span className="text-[10px] text-zinc-400 font-mono uppercase block font-bold">Ticket Price</span>
                  <span className="text-2xl font-black text-zinc-950 font-display block mt-1">
                    {selectedEvent.price > 0 ? `${selectedEvent.price} ETB` : "FREE RSVP"}
                  </span>
                  <span className="text-[10px] text-zinc-400 mt-2 block font-medium">
                    Verified through Chapa Payment API
                  </span>
                </div>

                <button
                  onClick={() => setIsRegistering(selectedEvent)}
                  className="w-full bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl py-3 text-xs font-bold transition-all shadow-md shadow-indigo-100 cursor-pointer"
                >
                  Book Secure Spot
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* REGISTRATION MODAL FORM */}
      {isRegistering && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl relative border border-zinc-100">
            <button
              onClick={() => {
                setIsRegistering(null);
                setRegStep(1);
              }}
              className="absolute top-4 right-4 text-zinc-400 hover:text-zinc-950 cursor-pointer bg-zinc-50 p-1.5 rounded-full"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="text-lg font-black tracking-tight text-zinc-900 mb-1 font-display">Secure Registration</h3>
            <p className="text-zinc-400 text-xs mb-4">You are registering for <span className="font-bold text-zinc-700">{isRegistering.title}</span>.</p>

            {/* Stepper progress indicator */}
            <div className="mb-6">
              <div className="flex items-center justify-between mb-3">
                {[1, 2, 3].map((step) => (
                  <div key={step} className="flex items-center flex-1 last:flex-none">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                      regStep === step
                        ? "bg-indigo-600 text-white shadow-md shadow-indigo-100 ring-4 ring-indigo-50"
                        : regStep > step
                        ? "bg-emerald-500 text-white"
                        : "bg-zinc-100 text-zinc-400"
                    }`}>
                      {regStep > step ? <Check className="w-4 h-4" /> : step}
                    </div>
                    {step < 3 && (
                      <div className={`h-1 flex-1 mx-2 rounded transition-all ${
                        regStep > step ? "bg-emerald-500" : "bg-zinc-100"
                      }`} />
                    )}
                  </div>
                ))}
              </div>
              <div className="text-center">
                <span className="text-[10px] font-mono font-bold text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-full uppercase tracking-wider">
                  Step {regStep} of 3: {regStep === 1 ? "Contact Details" : regStep === 2 ? "Additional Profile" : "Verify & RSVP"}
                </span>
              </div>
            </div>

            <form onSubmit={handleRegister} className="space-y-4">
              {/* STEP 1: CONTACT DETAILS */}
              {regStep === 1 && (
                <div className="space-y-4 animate-fade-in">
                  <div>
                    <label className="block text-[10px] font-black uppercase text-zinc-400 mb-1">Full Name</label>
                    <div className="relative">
                      <User className="absolute left-3 top-2.5 w-4 h-4 text-zinc-400" />
                      <input
                        type="text"
                        placeholder="Abenezer Samson"
                        value={regName}
                        onChange={(e) => setRegName(e.target.value)}
                        className="w-full bg-zinc-50 border border-zinc-200 rounded-xl pl-9 pr-4 py-2.5 text-xs focus:ring-1 focus:ring-indigo-600 outline-none"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-black uppercase text-zinc-400 mb-1">Email Address</label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-2.5 w-4 h-4 text-zinc-400" />
                      <input
                        type="email"
                        placeholder="abenezersamson414@gmail.com"
                        value={regEmail}
                        onChange={(e) => setRegEmail(e.target.value)}
                        className="w-full bg-zinc-50 border border-zinc-200 rounded-xl pl-9 pr-4 py-2.5 text-xs focus:ring-1 focus:ring-indigo-600 outline-none"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-black uppercase text-zinc-400 mb-1">Phone Number (Ethiopian)</label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-2.5 w-4 h-4 text-zinc-400" />
                      <input
                        type="tel"
                        placeholder="+251912345678"
                        value={regPhone}
                        onChange={(e) => setRegPhone(e.target.value)}
                        className="w-full bg-zinc-50 border border-zinc-200 rounded-xl pl-9 pr-4 py-2.5 text-xs focus:ring-1 focus:ring-indigo-600 outline-none"
                        required
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 2: CUSTOM QUESTIONS */}
              {regStep === 2 && (
                <div className="space-y-4 animate-fade-in">
                  <div className="bg-indigo-50/50 border border-indigo-100 p-3 rounded-2xl text-[11px] text-indigo-950 mb-2">
                    These optional details help us customize the event experience for you.
                  </div>
                  <div>
                    <label className="block text-[10px] font-black uppercase text-zinc-400 mb-1">What is your current Job Title / Role?</label>
                    <input
                      type="text"
                      placeholder="Developer, Founder, Creator..."
                      value={regAnswerJob}
                      onChange={(e) => setRegAnswerJob(e.target.value)}
                      className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-2.5 text-xs focus:ring-1 focus:ring-indigo-600 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black uppercase text-zinc-400 mb-1">Any dietary or special requirements?</label>
                    <input
                      type="text"
                      placeholder="Vegetarian, Halal, etc."
                      value={regAnswerDiet}
                      onChange={(e) => setRegAnswerDiet(e.target.value)}
                      className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-2.5 text-xs focus:ring-1 focus:ring-indigo-600 outline-none"
                    />
                  </div>
                </div>
              )}

              {/* STEP 3: REVIEW & CONFIRM */}
              {regStep === 3 && (
                <div className="space-y-3.5 animate-fade-in">
                  <div className="bg-zinc-50 border border-zinc-100 rounded-2xl p-4 space-y-2.5 text-xs">
                    <span className="text-[10px] text-zinc-400 uppercase font-mono tracking-wider font-bold block">Review Summary</span>
                    <div className="flex justify-between border-b border-zinc-100 pb-2">
                      <span className="text-zinc-500">Name</span>
                      <span className="font-extrabold text-zinc-800">{regName}</span>
                    </div>
                    <div className="flex justify-between border-b border-zinc-100 pb-2">
                      <span className="text-zinc-500">Email</span>
                      <span className="font-extrabold text-zinc-800">{regEmail}</span>
                    </div>
                    <div className="flex justify-between border-b border-zinc-100 pb-2">
                      <span className="text-zinc-500">Phone</span>
                      <span className="font-extrabold text-zinc-800 font-mono">{regPhone}</span>
                    </div>
                    {(regAnswerJob || regAnswerDiet) && (
                      <div className="pt-1.5 space-y-1.5">
                        <span className="text-[10px] text-zinc-400 uppercase font-mono tracking-wider block">Custom Answers</span>
                        {regAnswerJob && (
                          <div className="flex justify-between text-[11px]">
                            <span className="text-zinc-500">Role:</span>
                            <span className="text-zinc-700 font-semibold">{regAnswerJob}</span>
                          </div>
                        )}
                        {regAnswerDiet && (
                          <div className="flex justify-between text-[11px]">
                            <span className="text-zinc-500">Diet:</span>
                            <span className="text-zinc-700 font-semibold">{regAnswerDiet}</span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="bg-indigo-600 rounded-2xl p-4 text-white flex justify-between items-center shadow-lg shadow-indigo-100">
                    <div>
                      <span className="text-[10px] text-white/75 font-mono uppercase">Ticket Price</span>
                      <span className="text-xl font-black block mt-0.5 font-display">
                        {isRegistering.price > 0 ? `${isRegistering.price} ETB` : "FREE RSVP"}
                      </span>
                    </div>
                    <span className="text-[10px] bg-white/20 border border-white/10 px-2 py-1 rounded font-mono uppercase">
                      {isRegistering.price > 0 ? "Chapa Checkout" : "Instant RSVP"}
                    </span>
                  </div>
                </div>
              )}

              {/* Step Navigation Buttons */}
              <div className="flex gap-3 pt-3">
                {regStep > 1 && (
                  <button
                    type="button"
                    onClick={() => setRegStep(regStep - 1)}
                    className="bg-zinc-50 hover:bg-zinc-100 text-zinc-700 border border-zinc-200 rounded-xl px-4 py-3 text-xs font-bold transition-all flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>Back</span>
                  </button>
                )}

                {regStep < 3 ? (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      if (regStep === 1) {
                        if (!regName || !regEmail || !regPhone) {
                          showError("Name, Email and Phone are required.");
                          return;
                        }
                        if (!regEmail.includes("@")) {
                          showError("Please enter a valid email address.");
                          return;
                        }
                        setRegStep(2);
                      } else if (regStep === 2) {
                        setRegStep(3);
                      }
                    }}
                    className="flex-1 bg-zinc-950 hover:bg-zinc-800 text-white rounded-xl py-3 text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ml-auto"
                  >
                    <span>Continue</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="submit"
                    className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl py-3.5 text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-lg shadow-indigo-100 ml-auto"
                  >
                    <span>Proceed to {isRegistering.price > 0 ? "Chapa Checkout" : "Confirm RSVP"}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CHAPA PAYMENT MOCK CHECKOUT IFRAME OVERLAY */}
      {chapaCheckoutUrl && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl overflow-hidden border border-zinc-100 flex flex-col">
            {/* Chapa header branding */}
            <div className="bg-[#1c2434] p-5 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 bg-[#00e396] rounded-full flex items-center justify-center font-bold text-xs text-[#1c2434]">
                  C
                </div>
                <span className="font-extrabold tracking-tight text-xs font-mono">CHAPA SECURED CHECKOUT</span>
              </div>
              <span className="text-[10px] bg-white/10 text-white px-2 py-0.5 rounded font-mono uppercase">ETB ONLY</span>
            </div>

            <div className="p-6 space-y-6">
              <div className="text-center space-y-1 bg-zinc-50 p-4 rounded-2xl border border-zinc-100">
                <span className="text-[10px] text-zinc-400 uppercase tracking-widest font-black block">Merchant Authorization</span>
                <span className="text-2xl font-black text-zinc-900 font-display block">
                  {isRegistering?.price} <span className="text-sm font-semibold text-zinc-500">ETB</span>
                </span>
                <span className="text-[10px] text-zinc-400 block font-mono">Reference: {currentReference}</span>
              </div>

              {/* Payment Details Form Card */}
              <div className="space-y-3">
                <span className="text-[10px] font-black uppercase text-zinc-400 block">Simulate Gateway Transaction</span>
                
                <div className="bg-indigo-50 border border-indigo-100/50 p-3.5 rounded-xl text-indigo-950 text-xs flex gap-3">
                  <ShieldAlert className="w-5 h-5 text-indigo-600 flex-shrink-0" />
                  <p className="leading-relaxed">
                    This is a secure Chapa merchant simulation flow mimicking the verified callback webhooks. Clicking <b>Authorize Payment</b> transmits success to Express backend API instantly.
                  </p>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="flex justify-between text-zinc-500 py-1 border-b border-zinc-50">
                    <span>Cardholder / Account</span>
                    <span className="font-bold text-zinc-800">{regName}</span>
                  </div>
                  <div className="flex justify-between text-zinc-500 py-1 border-b border-zinc-50">
                    <span>Email address</span>
                    <span className="font-bold text-zinc-800">{regEmail}</span>
                  </div>
                  <div className="flex justify-between text-zinc-500 py-1">
                    <span>Acquiring Currency</span>
                    <span className="font-bold text-zinc-800 font-mono">ETB (Ethiopian Birr)</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  onClick={simulatePaymentFailure}
                  disabled={isProcessingPayment}
                  className="bg-zinc-100 hover:bg-zinc-200 text-zinc-800 rounded-xl py-3 text-xs font-bold transition-all text-center cursor-pointer"
                >
                  Decline
                </button>
                <button
                  onClick={simulatePaymentSuccess}
                  disabled={isProcessingPayment}
                  className="bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl py-3 text-xs font-bold transition-all text-center shadow-lg shadow-emerald-100 cursor-pointer"
                >
                  {isProcessingPayment ? "Verifying..." : "Authorize Payment"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* DIGITAL TICKET SCAN-READY OVERLAY */}
      {activeTicket && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full shadow-2xl relative overflow-hidden border border-zinc-100 animate-slide-in">
            {/* Card Notch styling */}
            <div className="absolute top-[210px] -left-3 w-6 h-6 bg-zinc-900 rounded-full"></div>
            <div className="absolute top-[210px] -right-3 w-6 h-6 bg-zinc-900 rounded-full"></div>

            <button
              onClick={() => setActiveTicket(null)}
              className="absolute top-4 right-4 text-zinc-400 hover:text-zinc-950 bg-zinc-50 p-1.5 rounded-full cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Ticket Details */}
            <div className="p-6 border-b border-dashed border-zinc-200 pb-8 bg-indigo-600 text-white rounded-b-3xl">
              <span className="bg-white/20 text-white text-[9px] px-2.5 py-1 rounded-full font-bold uppercase tracking-wider">
                AURA Secured Pass
              </span>
              <h3 className="text-base font-extrabold mt-3 leading-tight font-display">
                {events.find(e => e.id === activeTicket.eventId)?.title || "Exclusive Access"}
              </h3>
              <p className="text-xs text-white/80 mt-1 flex items-center gap-1 font-mono">
                <Calendar className="w-3.5 h-3.5" />
                {events.find(e => e.id === activeTicket.eventId)?.date} • {events.find(e => e.id === activeTicket.eventId)?.time}
              </p>
              <p className="text-xs text-white/80 mt-1 flex items-center gap-1 font-mono">
                <MapPin className="w-3.5 h-3.5" />
                {events.find(e => e.id === activeTicket.eventId)?.location.split(",")[0]}
              </p>
            </div>

            {/* Bottom barcode section */}
            <div className="p-6 pt-10 text-center space-y-4">
              {/* SVG QR Code Simulation */}
              <div className="w-40 h-40 bg-zinc-50 mx-auto rounded-2xl border border-zinc-100 flex flex-col items-center justify-center p-4">
                <svg className="w-full h-full text-zinc-900" viewBox="0 0 100 100" fill="currentColor">
                  {/* Outer Frame */}
                  <rect x="5" y="5" width="20" height="20" fill="currentColor" />
                  <rect x="8" y="8" width="14" height="14" fill="white" />
                  <rect x="11" y="11" width="8" height="8" fill="currentColor" />

                  <rect x="75" y="5" width="20" height="20" fill="currentColor" />
                  <rect x="78" y="8" width="14" height="14" fill="white" />
                  <rect x="11" y="75" width="8" height="8" fill="currentColor" />

                  <rect x="5" y="75" width="20" height="20" fill="currentColor" />
                  <rect x="8" y="78" width="14" height="14" fill="white" />
                  <rect x="75" y="75" width="20" height="20" fill="currentColor" />

                  {/* Randomized Inner Pixels */}
                  <rect x="35" y="10" width="10" height="5" />
                  <rect x="50" y="5" width="5" height="15" />
                  <rect x="65" y="15" width="10" height="10" />
                  <rect x="30" y="30" width="15" height="15" />
                  <rect x="55" y="35" width="20" height="10" />
                  <rect x="10" y="45" width="15" height="5" />
                  <rect x="15" y="55" width="5" height="15" />
                  <rect x="40" y="55" width="20" height="5" />
                  <rect x="65" y="50" width="5" height="20" />
                  <rect x="35" y="70" width="20" height="15" />
                  <rect x="65" y="75" width="5" height="5" />
                  <rect x="60" y="80" width="10" height="10" />
                </svg>
              </div>

              <div className="space-y-1">
                <span className="text-[9px] text-zinc-400 uppercase tracking-widest font-black block">Registered Attendee</span>
                <span className="text-sm font-extrabold text-zinc-900 block">{activeTicket.name}</span>
                <span className="text-[10px] text-zinc-500 block font-mono">{activeTicket.id}</span>
              </div>

              <div className="bg-zinc-50 border border-zinc-100 rounded-xl p-2.5 text-[10px] text-zinc-400 font-mono">
                Payment ref: {activeTicket.txnRef}
              </div>

              {(() => {
                const eventObj = events.find(e => e.id === activeTicket.eventId);
                return eventObj ? (
                  <button
                    onClick={() => downloadIcsFile(eventObj)}
                    className="w-full bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl py-3 text-xs font-bold transition-all flex items-center justify-center gap-2 shadow-lg shadow-indigo-100 cursor-pointer mt-4"
                  >
                    <Calendar className="w-4 h-4 text-white" />
                    <span>Add to Calendar (.ics)</span>
                  </button>
                ) : null;
              })()}
            </div>
          </div>
        </div>
      )}

      {/* CREATE EVENT DIALOG OVERLAY */}
      {isCreatingEvent && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto animate-fade-in">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 md:p-8 shadow-2xl relative border border-zinc-100 max-h-[90vh] overflow-y-auto my-8">
            <button
              onClick={() => setIsCreatingEvent(false)}
              className="absolute top-4 right-4 text-zinc-400 hover:text-zinc-950 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="w-5 h-5 text-indigo-600" />
              <h2 className="text-xl font-black tracking-tight text-zinc-900 font-display">Publish New Occasion</h2>
            </div>
            <p className="text-zinc-400 text-xs mb-6">Your event will be broadcasted across active AURA community channels instantly.</p>

            <form onSubmit={handleCreateEvent} className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-black uppercase text-zinc-400 mb-1">Event Title</label>
                  <input
                    type="text"
                    placeholder="Ethio-Tech Summit..."
                    value={newEventTitle}
                    onChange={(e) => setNewEventTitle(e.target.value)}
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-2.5 text-xs focus:ring-1 focus:ring-indigo-600 outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black uppercase text-zinc-400 mb-1">Organizer/Company Name</label>
                  <input
                    type="text"
                    value={newEventOrganizer}
                    onChange={(e) => setNewEventOrganizer(e.target.value)}
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-2.5 text-xs focus:ring-1 focus:ring-indigo-600 outline-none"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-black uppercase text-zinc-400 mb-1">Event Description</label>
                <textarea
                  rows={3}
                  placeholder="Provide comprehensive details about speakers, topics and objectives..."
                  value={newEventDesc}
                  onChange={(e) => setNewEventDesc(e.target.value)}
                  className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-2.5 text-xs focus:ring-1 focus:ring-indigo-600 outline-none"
                  required
                ></textarea>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[10px] font-black uppercase text-zinc-400 mb-1">Date</label>
                  <input
                    type="date"
                    value={newEventDate}
                    onChange={(e) => setNewEventDate(e.target.value)}
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-2.5 text-xs focus:ring-1 focus:ring-indigo-600 outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black uppercase text-zinc-400 mb-1">Time</label>
                  <input
                    type="text"
                    value={newEventTime}
                    onChange={(e) => setNewEventTime(e.target.value)}
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-2.5 text-xs focus:ring-1 focus:ring-indigo-600 outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black uppercase text-zinc-400 mb-1">Medium</label>
                  <select
                    value={newEventType}
                    onChange={(e: any) => setNewEventType(e.target.value)}
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2.5 text-xs focus:ring-1 focus:ring-indigo-600 outline-none"
                  >
                    <option value="offline">Offline / In-Person</option>
                    <option value="online">Online / Streaming</option>
                    <option value="hybrid">Hybrid</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[10px] font-black uppercase text-zinc-400 mb-1">Ticket Fee (ETB)</label>
                  <input
                    type="number"
                    min="0"
                    placeholder="Enter 0 for free"
                    value={newEventPrice}
                    onChange={(e) => setNewEventPrice(e.target.value)}
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-2.5 text-xs focus:ring-1 focus:ring-indigo-600 outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black uppercase text-zinc-400 mb-1">Capacity Limit</label>
                  <input
                    type="number"
                    min="1"
                    value={newEventCapacity}
                    onChange={(e) => setNewEventCapacity(e.target.value)}
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-2.5 text-xs focus:ring-1 focus:ring-indigo-600 outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black uppercase text-zinc-400 mb-1">Category</label>
                  <select
                    value={newEventTag}
                    onChange={(e) => setNewEventTag(e.target.value)}
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2.5 text-xs focus:ring-1 focus:ring-indigo-600 outline-none"
                  >
                    <option value="Tech">Tech</option>
                    <option value="Startup">Startup</option>
                    <option value="Fintech">Fintech</option>
                    <option value="Design">Design</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-black uppercase text-zinc-400 mb-1">Venue / Streaming Link</label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-2.5 w-4 h-4 text-zinc-400" />
                  <input
                    type="text"
                    placeholder="Skylight Hotel, Addis Ababa"
                    value={newEventLoc}
                    onChange={(e) => setNewEventLoc(e.target.value)}
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-xl pl-9 pr-4 py-2.5 text-xs focus:ring-1 focus:ring-indigo-600 outline-none"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-zinc-900 hover:bg-zinc-800 text-white rounded-xl py-3.5 text-xs font-bold transition-all shadow-md shadow-zinc-200 cursor-pointer"
              >
                Publish Live Event
              </button>
            </form>
          </div>
        </div>
      )}

      {/* EVENT SHARING MODAL */}
      {shareEvent && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl relative border border-zinc-100 animate-slide-in">
            <button
              onClick={() => setShareEvent(null)}
              className="absolute top-4 right-4 text-zinc-400 hover:text-zinc-950 cursor-pointer bg-zinc-50 p-1.5 rounded-full"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="text-center pb-2">
              <div className="w-12 h-12 bg-indigo-50 border border-indigo-100 rounded-full flex items-center justify-center text-indigo-600 mx-auto mb-3">
                <Send className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-black tracking-tight text-zinc-900 font-display">Spread the Word</h3>
              <p className="text-zinc-400 text-xs mt-1">Invite friends and coworkers to attend <span className="font-bold text-zinc-700">{shareEvent.title}</span>.</p>
            </div>

            <div className="space-y-4 mt-4">
              {/* Invite Link copy bar */}
              <div>
                <label className="block text-[10px] font-black uppercase text-zinc-400 mb-1">Direct Invitation Link</label>
                <div className="flex gap-2">
                  <div className="flex-1 bg-zinc-50 border border-zinc-200 rounded-xl px-3 py-2 text-[11px] text-zinc-600 font-mono truncate select-all flex items-center">
                    https://aura.com/events/{shareEvent.id}
                  </div>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(`https://aura.com/events/${shareEvent.id}`);
                      showSuccess("Event link copied to clipboard!");
                    }}
                    className="bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl px-3.5 py-2 text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy</span>
                  </button>
                </div>
              </div>

              {/* Email / Slack format template copy box */}
              <div>
                <label className="block text-[10px] font-black uppercase text-zinc-400 mb-1">Formatted Announcement Message</label>
                <div className="bg-zinc-50 border border-zinc-200 rounded-2xl p-3.5 text-[11px] text-zinc-600 space-y-1 text-left select-all">
                  <p className="font-bold text-zinc-800">🚀 Hey everyone! I'm attending "{shareEvent.title}" on {shareEvent.date} at {shareEvent.time}.</p>
                  <p>📍 Location: {shareEvent.location}</p>
                  <p>🎟️ Secure your ticket or RSVP here: https://aura.com/events/{shareEvent.id}</p>
                </div>
                <button
                  onClick={() => {
                    const msg = `🚀 Hey everyone! I'm attending "${shareEvent.title}" on ${shareEvent.date} at ${shareEvent.time}.\n📍 Location: ${shareEvent.location}\n🎟️ Secure your ticket or RSVP here: https://aura.com/events/${shareEvent.id}`;
                    navigator.clipboard.writeText(msg);
                    showSuccess("Custom invite message copied to clipboard!");
                  }}
                  className="w-full mt-2 bg-zinc-50 hover:bg-zinc-100 text-zinc-700 border border-zinc-200 rounded-xl py-2.5 text-xs font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5 text-zinc-500" />
                  <span>Copy Formatted Message</span>
                </button>
              </div>

              {/* Quick social sharing shortcuts */}
              <div className="grid grid-cols-3 gap-2.5 pt-1">
                <button
                  onClick={() => {
                    window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(`I'm going to ${shareEvent.title}! Join me on Aura: https://aura.com/events/${shareEvent.id}`)}`, "_blank");
                  }}
                  className="bg-[#1da1f2]/10 hover:bg-[#1da1f2]/20 border border-[#1da1f2]/20 text-[#1da1f2] py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer text-center"
                >
                  X / Twitter
                </button>
                <button
                  onClick={() => {
                    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(`Check out ${shareEvent.title} on Aura: https://aura.com/events/${shareEvent.id}`)}`, "_blank");
                  }}
                  className="bg-[#25d366]/10 hover:bg-[#25d366]/20 border border-[#25d366]/20 text-[#25d366] py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer text-center"
                >
                  WhatsApp
                </button>
                <button
                  onClick={() => {
                    window.open(`https://telegram.me/share/url?url=${encodeURIComponent(`https://aura.com/events/${shareEvent.id}`)}&text=${encodeURIComponent(`Join me for ${shareEvent.title}`)}`, "_blank");
                  }}
                  className="bg-[#0088cc]/10 hover:bg-[#0088cc]/20 border border-[#0088cc]/20 text-[#0088cc] py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer text-center"
                >
                  Telegram
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="border-t border-zinc-100 bg-white py-8 px-6 mt-12 text-center text-xs text-zinc-400">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4">
          <span className="font-extrabold tracking-tighter text-zinc-500 font-display">AURA • Modern Event Orchestration</span>
          <span>© 2026 AURA Inc. Secured Chapa Integrations. All rights reserved.</span>
        </div>
      </footer>
    </div>
  );
}
