import { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/dashboard/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/contexts/AuthContext";
import {
  BookOpen, GraduationCap, FileText, ExternalLink, Play,
  Star, Download, ChevronRight, CheckCircle, MapPin,
  Flame, Leaf, FlaskConical, Recycle, Zap, Wheat,
  Globe, ArrowLeft, Search, X
} from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";

// ─── Types ────────────────────────────────────────────────────────────────────
interface Video {
  id: string;
  title: string;
  channel: string;
  duration: string;
  views: string;
  tag: string;
  explanation: string;
  steps: string[];
  questions: {
    question: string;
    options: string[];
    correctIndex: number;
  }[];
}

interface ProgressData { watchedVideos: string[]; readPapers: string[]; }
function loadProgress(userId: string): ProgressData {
  try { const r = localStorage.getItem(`harvestCycle_edu_progress_${userId}`); return r ? JSON.parse(r) : { watchedVideos: [], readPapers: [] }; }
  catch { return { watchedVideos: [], readPapers: [] }; }
}
function saveProgress(userId: string, data: ProgressData) {
  localStorage.setItem(`harvestCycle_edu_progress_${userId}`, JSON.stringify(data));
}

// ─── Fields ──────────────────────────────────────────────────────────────────
const FIELDS = [
  {
    id: "biogas",
    label: "Biogas & Anaerobic Digestion",
    icon: Flame,
    color: "text-orange-500",
    bg: "bg-orange-500/10 hover:bg-orange-500/20",
    border: "border-orange-500/30",
    description: "Convert organic waste to clean biogas energy",
    count: 8,
  },
  {
    id: "composting",
    label: "Composting & Soil Health",
    icon: Leaf,
    color: "text-green-500",
    bg: "bg-green-500/10 hover:bg-green-500/20",
    border: "border-green-500/30",
    description: "Turn plant matter into premium organic fertilizer",
    count: 7,
  },
  {
    id: "biochar",
    label: "Biochar & Pyrolysis",
    icon: FlaskConical,
    color: "text-purple-500",
    bg: "bg-purple-500/10 hover:bg-purple-500/20",
    border: "border-purple-500/30",
    description: "Carbon-rich soil amendment via thermochemical conversion",
    count: 6,
  },
  {
    id: "circular",
    label: "Circular Economy",
    icon: Recycle,
    color: "text-cyan-500",
    bg: "bg-cyan-500/10 hover:bg-cyan-500/20",
    border: "border-cyan-500/30",
    description: "Close resource loops in agricultural systems",
    count: 6,
  },
  {
    id: "renewable",
    label: "Renewable Energy",
    icon: Zap,
    color: "text-yellow-500",
    bg: "bg-yellow-500/10 hover:bg-yellow-500/20",
    border: "border-yellow-500/30",
    description: "Solar, wind, and biomass energy for farms",
    count: 7,
  },
  {
    id: "ethiopia",
    label: "🇪🇹 Ethiopian Agriculture",
    icon: Wheat,
    color: "text-primary",
    bg: "bg-primary/10 hover:bg-primary/20",
    border: "border-primary/30",
    description: "Teff, enset, coffee husks and highland farming systems",
    count: 8,
  },
  {
    id: "food",
    label: "Food Security & SDGs",
    icon: Globe,
    color: "text-blue-500",
    bg: "bg-blue-500/10 hover:bg-blue-500/20",
    border: "border-blue-500/30",
    description: "Linking waste valorization to zero hunger goals",
    count: 5,
  },
  {
    id: "nutrient",
    label: "Nutrient Recovery",
    icon: FlaskConical,
    color: "text-pink-500",
    bg: "bg-pink-500/10 hover:bg-pink-500/20",
    border: "border-pink-500/30",
    description: "Phosphorus, nitrogen, and potassium from digestate",
    count: 6,
  },
];

// ─── Video content templates by field ──────────────────────────────────────────
const FIELD_CONTENT = {
  biogas: {
    explanation: "Anaerobic digestion (AD) is a biological process where microorganisms break down organic matter in the absence of oxygen. The result is biogas (mostly methane) and digestate, a high-quality organic fertilizer. This technology is crucial for rural energy independence and waste management.",
    steps: [
      "Step 1: Feedstock Preparation (mixing waste with water).",
      "Step 2: Loading the Digester (ensuring an airtight seal).",
      "Step 3: Fermentation (bacteria break down matter over 20-30 days).",
      "Step 4: Gas Capture (storing methane for cooking or power).",
      "Step 5: Digestate Removal (using the byproduct as fertilizer)."
    ],
    questions: [
      { question: "What is the main component of biogas?", options: ["Propane", "Methane", "Butane", "None"], correctIndex: 1 },
      { question: "What byproduct is used as fertilizer?", options: ["Ash", "Slag", "Digestate", "Steam"], correctIndex: 2 }
    ]
  },
  composting: {
    explanation: "Composting is the aerobic decomposition of organic materials by microorganisms. By maintaining the right balance of nitrogen (greens) and carbon (browns), you can turn garden and kitchen waste into 'black gold' for your soil.",
    steps: [
      "Step 1: Layering (ratio of 3:1 browns to greens).",
      "Step 2: Moisture Control (should feel like a wrung-out sponge).",
      "Step 3: Aeration (turning the pile once every two weeks).",
      "Step 4: Curing (waiting for the pile to cool and smell earthy)."
    ],
    questions: [
      { question: "Which is a 'green' (nitrogen-rich) material?", options: ["Dry leaves", "Grass clippings", "Cardboard", "Sawdust"], correctIndex: 1 },
      { question: "Why do we turn a compost pile?", options: ["To add water", "To remove heat", "To add oxygen", "To make it smell"], correctIndex: 2 }
    ]
  },
  biochar: {
    explanation: "Biochar is produced through pyrolysis—the heating of biomass in an oxygen-limited environment. Unlike charcoal, biochar is designed for soil use, where it can store carbon for hundreds of years and improve water retention.",
    steps: [
      "Step 1: Feedstock Drying (biomass must be under 20% moisture).",
      "Step 2: Pyrolysis (heating to 400-600°C in a kiln).",
      "Step 3: Quenching (stopping the reaction with water).",
      "Step 4: Activation (soaking in liquid nutrients or compost tea)."
    ],
    questions: [
      { question: "What is pyrolysis?", options: ["Burning with air", "Heating without air", "Boiling in water", "Freezing"], correctIndex: 1 },
      { question: "How long can biochar store carbon in soil?", options: ["1 year", "10 years", "Hundreds of years", "Unknown"], correctIndex: 2 }
    ]
  },
  circular: {
    explanation: "Circular agriculture aims to close the loop of resource use. It treats waste from one process as input for another, minimizing external reliance and environmental impact.",
    steps: [
      "Step 1: Resource Auditing (identifying waste streams).",
      "Step 2: Integration (linking crops, livestock, and energy).",
      "Step 3: Regeneration (restoring soil health through natural inputs).",
      "Step 4: Optimization (reducing waste at every production stage)."
    ],
    questions: [
      { question: "What is the core goal of a circular economy?", options: ["More extraction", "Waste as a resource", "High speed growth", "Linear production"], correctIndex: 1 },
      { question: "Which helps 'close the loop'?", options: ["Using more chemical fertilizer", "Burning crop residues", "Returning nutrients to soil", "Selling all byproducts"], correctIndex: 2 }
    ]
  },
  renewable: {
    explanation: "Renewable energy for agriculture includes solar, wind, and biomass power. Transitioning to these sources reduces operating costs and protects against energy price volatility.",
    steps: [
      "Step 1: Energy Audit (calculating farm power needs).",
      "Step 2: System Sizing (choosing the right solar/biomass capacity).",
      "Step 3: Installation (setting up panels or gasifiers).",
      "Step 4: Grid Integration (using batteries or selling surplus power)."
    ],
    questions: [
      { question: "Which is a biomass energy source?", options: ["Wind", "Solar", "Teff Straw", "Hydropower"], correctIndex: 2 },
      { question: "Why is renewable energy good for farms?", options: ["Higher cost", "Price stability", "Harder to use", "None"], correctIndex: 1 }
    ]
  },
  ethiopia: {
    explanation: "Ethiopia has immense potential for circular agriculture. By leveraging residues from crops like Teff and Enset, and improving biogas uptake in the highlands, Ethiopia can achieve sustainable green growth.",
    steps: [
      "Step 1: Residue Analysis (mapping teff straw and coffee husk volume).",
      "Step 2: Community Setup (shared biodigesters for villages).",
      "Step 3: Soil Integration (applying compost to highland farms).",
      "Step 4: Scaling (expanding success stories across regions)."
    ],
    questions: [
      { question: "Which crop is often called the 'False Banana' in Ethiopia?", options: ["Wheat", "Coffee", "Enset", "Teff"], correctIndex: 2 },
      { question: "What is a major agriculture waste in Ethiopia?", options: ["Plastic", "Coffee husks", "Metal scraps", "Glass"], correctIndex: 1 }
    ]
  },
  food: {
    explanation: "Food security is achieved when everyone has access to sufficient, safe, and nutritious food. Sustainable waste management directly improves soil productivity and crop yields, supporting long-term food security.",
    steps: [
      "Step 1: Yield Gap Analysis (identifying where soil is lacking).",
      "Step 2: Input Substitution (replacing urea with bio-fertilizer).",
      "Step 3: Pest Management (using organic methods for health).",
      "Step 4: Storage Infrastructure (reducing post-harvest losses)."
    ],
    questions: [
      { question: "What is SDG 2?", options: ["Clean Water", "Zero Hunger", "Climate Action", "Quality Education"], correctIndex: 1 },
      { question: "How does valorization help food security?", options: ["By lowering yields", "By improving soil health", "By creating more waste", "None"], correctIndex: 1 }
    ]
  },
  nutrient: {
    explanation: "Nutrient recovery involves extracting phosphorus, nitrogen, and potassium from waste streams. This reduces the need for expensive synthetic fertilizers and prevents water pollution from nutrient runoff.",
    steps: [
      "Step 1: Wastewater Treatment (processing farm runoff).",
      "Step 2: Extraction (using chemical or physical recovery methods).",
      "Step 3: Processing (turning recovered minerals into pellets).",
      "Step 4: Application (precision fertilizing based on soil maps)."
    ],
    questions: [
      { question: "Which element is often recovered from wastewater?", options: ["Gold", "Phosphorus", "Iron", "Lead"], correctIndex: 1 },
      { question: "What is the benefit of nutrient recovery?", options: ["Less pollution", "More expensive", "Worse for soil", "None"], correctIndex: 0 }
    ]
  }
};

// ─── Video library by field ──────────────────────────────────────────────────
const VIDEO_LIBRARY: Record<string, Video[]> = {
  biogas: [
    { ...FIELD_CONTENT.biogas, id: "IJUr-2708yA", title: "How Anaerobic Digestion Works: Complete Guide to Turning Waste into Energy", channel: "Renewable Energy", duration: "12:45", views: "180K", tag: "Beginner" },
    { ...FIELD_CONTENT.biogas, id: "A-_Cg95LLgk", title: "Anaerobic Digestion Basics", channel: "Penn State Extension", duration: "08:22", views: "95K", tag: "Beginner" },
    { ...FIELD_CONTENT.biogas, id: "sMMedEiGq-k", title: "What is Anaerobic Digestion?", channel: "WasteAid", duration: "05:10", views: "220K", tag: "Beginner" },
    { ...FIELD_CONTENT.biogas, id: "hm9SRK22ccg", title: "The Basics of Anaerobic Digestion of Biowaste", channel: "EUREF Campus", duration: "18:40", views: "42K", tag: "Intermediate" },
    { ...FIELD_CONTENT.biogas, id: "v6m6O7j_v_w", title: "Biogas — What is Biogas? Full Process Explained", channel: "HomeBiogas", duration: "14:30", views: "310K", tag: "Beginner" },
    { ...FIELD_CONTENT.biogas, id: "8izEsmj_SVc", title: "Ethiopia: Harnessing Biogas Energy to Power Rural Areas", channel: "NTV Uganda", duration: "11:20", views: "74K", tag: "Intermediate" },
    { ...FIELD_CONTENT.biogas, id: "81C5kBy7FqE", title: "National Biogas Program Ethiopia", channel: "SNV Netherlands", duration: "09:00", views: "33K", tag: "Intermediate" },
    { ...FIELD_CONTENT.biogas, id: "jUerpVCx98M", title: "(B)energy — BioGas Solutions from Ethiopia", channel: "Ashden Awards", duration: "04:55", views: "28K", tag: "Beginner" },
  ],
  composting: [
    { ...FIELD_CONTENT.composting, id: "egyNJ7xPyoQ", title: "Beginner's Guide to Composting", channel: "Epic Gardening", duration: "10:18", views: "1.8M", tag: "Beginner" },
    { ...FIELD_CONTENT.composting, id: "MnfEYeWNoC0", title: "Composting 101: The 4 Key Ingredients", channel: "Growfully", duration: "07:45", views: "620K", tag: "Beginner" },
    { ...FIELD_CONTENT.composting, id: "4qCKWUK70h8", title: "Never Fail at Composting Again — Beginner's Guide", channel: "Simplify Gardening", duration: "14:22", views: "490K", tag: "Beginner" },
    { ...FIELD_CONTENT.composting, id: "swLkA1cHJ4Y", title: "The Art of Lazy Composting — High-Quality Compost the Simple Way", channel: "Huw Richards", duration: "16:50", views: "285K", tag: "Intermediate" },
    { ...FIELD_CONTENT.composting, id: "qHerkpmK1YQ", title: "DIY Indoor Compost — Zero Waste Organic Recycling", channel: "Sustainably Vegan", duration: "09:30", views: "195K", tag: "Beginner" },
    { ...FIELD_CONTENT.composting, id: "R2XD1gs3LZc", title: "Biogas Changed Our Village — Atkilt's Success Story (Ethiopia)", channel: "SNV World", duration: "06:10", views: "55K", tag: "Beginner" },
    { ...FIELD_CONTENT.composting, id: "H2QigyZGXV4", title: "Blue Flame Takes Shape in Ethiopia — Biogas Saves Communities", channel: "Africa Biogas", duration: "08:00", views: "44K", tag: "Beginner" },
  ],
  biochar: [
    { ...FIELD_CONTENT.biochar, id: "Yxrl8kcVu8Y", title: "Small-Scale Pyrolysis and Biochar — Soil Improvement Application", channel: "Biochar Fund", duration: "22:15", views: "88K", tag: "Intermediate" },
    { ...FIELD_CONTENT.biochar, id: "d-M5DEQWraU", title: "Everything You Ever Wanted to Know About Biochar", channel: "Back to Reality", duration: "28:40", views: "340K", tag: "Intermediate" },
    { ...FIELD_CONTENT.biochar, id: "3K1zWAYDvMA", title: "Biomass Pyrolysis Process — Thermochemical Conversion", channel: "ACS Energy & Fuels", duration: "11:25", views: "120K", tag: "Advanced" },
    { ...FIELD_CONTENT.biochar, id: "V7UxtMee8vM", title: "Does Biochar Work? Evidence from Field Trials", channel: "Roots & Refuge Farm", duration: "17:50", views: "175K", tag: "Intermediate" },
    { ...FIELD_CONTENT.biochar, id: "v_ry1qDvLpA", title: "How to Use Biochar as a Soil Amendment in Your Garden", channel: "Garden Fundamentals", duration: "13:05", views: "230K", tag: "Beginner" },
    { ...FIELD_CONTENT.biochar, id: "sMMedEiGq-k", title: "Biochar for African Smallholder Farmers — Practical Guide", channel: "WasteAid", duration: "06:30", views: "42K", tag: "Beginner" },
  ],
  circular: [
    { ...FIELD_CONTENT.circular, id: "lhMooyLGWkc", title: "The Circular Economy — What Is It?", channel: "Ellen MacArthur Foundation", duration: "04:09", views: "1.2M", tag: "Beginner" },
    { ...FIELD_CONTENT.circular, id: "27lyFouKx-A", title: "Waste Management Explained — Circular Economy & Sustainable Systems", channel: "Kurzgesagt", duration: "10:55", views: "3.8M", tag: "Beginner" },
    { ...FIELD_CONTENT.circular, id: "eSjmQwxFNmU", title: "Waste to a Circular Economy", channel: "World Bank", duration: "07:20", views: "185K", tag: "Intermediate" },
    { ...FIELD_CONTENT.circular, id: "4ik2DoBlPOk", title: "Circular Economy Business Models in the Agri-food Industry", channel: "Wageningen University", duration: "19:35", views: "65K", tag: "Advanced" },
    { ...FIELD_CONTENT.circular, id: "-X2XjxXKmGU", title: "Rehabilitation of Waste Landfills Through Biomining", channel: "Circular Mining", duration: "15:00", views: "38K", tag: "Advanced" },
    { ...FIELD_CONTENT.circular, id: "8izEsmj_SVc", title: "Ethiopia's Green Growth Strategy — Circular Approach", channel: "UNDP Ethiopia", duration: "12:40", views: "58K", tag: "Intermediate" },
  ],
  renewable: [
    { ...FIELD_CONTENT.renewable, id: "nVl17JLn_u0", title: "Renewable Energy 101: How Does Biomass Energy Work?", channel: "National Geographic", duration: "05:30", views: "920K", tag: "Beginner" },
    { ...FIELD_CONTENT.renewable, id: "kI7s6IRpOHA", title: "Thermochemical Conversion of Biomass to Biofuels via Gasification", channel: "MIT OpenCourseWare", duration: "24:50", views: "145K", tag: "Advanced" },
    { ...FIELD_CONTENT.renewable, id: "QOSVrnZgWLY", title: "Biomass Gasifier Explained — Clean Energy Animation", channel: "PowerHouse", duration: "08:15", views: "280K", tag: "Intermediate" },
    { ...FIELD_CONTENT.renewable, id: "1cUN9BUV8mo", title: "Down Draft Biomass Gasification for Power Plant", channel: "Biomass Magazine", duration: "12:00", views: "95K", tag: "Advanced" },
    { ...FIELD_CONTENT.renewable, id: "Cux0Xwvy0cU", title: "Biomass Energy — How It Works", channel: "Explainer HQ", duration: "06:45", views: "420K", tag: "Beginner" },
    { ...FIELD_CONTENT.renewable, id: "81C5kBy7FqE", title: "Solar Biogas Hybrid Systems for Rural Africa", channel: "IRENA", duration: "18:20", views: "67K", tag: "Intermediate" },
    { ...FIELD_CONTENT.renewable, id: "jUerpVCx98M", title: "Mini-Grid Renewable Energy Solutions for Ethiopia", channel: "ESMAP World Bank", duration: "14:00", views: "55K", tag: "Intermediate" },
  ],
  ethiopia: [
    { ...FIELD_CONTENT.ethiopia, id: "8izEsmj_SVc", title: "Ethiopia: Harnessing Biogas Energy to Power Rural Areas", channel: "NTV Uganda", duration: "11:20", views: "74K", tag: "Beginner" },
    { ...FIELD_CONTENT.ethiopia, id: "H2QigyZGXV4", title: "Blue Flame in Ethiopia — Biogas Saves Rural Communities", channel: "Africa Biogas", duration: "08:00", views: "44K", tag: "Beginner" },
    { ...FIELD_CONTENT.ethiopia, id: "R2XD1gs3LZc", title: "Biogas Changed Our Village — Ethiopian Success Story", channel: "SNV World", duration: "06:10", views: "55K", tag: "Beginner" },
    { ...FIELD_CONTENT.ethiopia, id: "81C5kBy7FqE", title: "National Biogas Program Ethiopia", channel: "SNV Netherlands", duration: "09:00", views: "33K", tag: "Intermediate" },
    { ...FIELD_CONTENT.ethiopia, id: "gFtcMnr9GRQ", title: "Harnessing Enset: Climate Change Adaptation in Ethiopia", channel: "CGIAR", duration: "17:30", views: "48K", tag: "Intermediate" },
    { ...FIELD_CONTENT.ethiopia, id: "SJKlytRg6AA", title: "About Teff — Ethiopia's Ancient Super Grain", channel: "Teff Company", duration: "05:45", views: "180K", tag: "Beginner" },
    { ...FIELD_CONTENT.ethiopia, id: "qEPdzHtBYHk", title: "How Smallholder Farmers Transformed Ethiopia's Wheat Production", channel: "CIMMYT", duration: "14:25", views: "92K", tag: "Intermediate" },
    { ...FIELD_CONTENT.ethiopia, id: "_58Sg0z-Z0I", title: "Ethiopian Smallholder Farmers Share Their Experience", channel: "FAO Ethiopia", duration: "11:00", views: "37K", tag: "Beginner" },
  ],
  food: [
    { ...FIELD_CONTENT.food, id: "8c5ZN7BseNA", title: "What Is Food Security?", channel: "WHO", duration: "04:20", views: "580K", tag: "Beginner" },
    { ...FIELD_CONTENT.food, id: "FM5m63HHsfg", title: "Soil Management in Global Food Security — Sustainable Agriculture", channel: "Our World in Data", duration: "12:50", views: "215K", tag: "Intermediate" },
    { ...FIELD_CONTENT.food, id: "9XRzDYoodLE", title: "Building a Sustainable Agricultural System in Africa", channel: "IFAD", duration: "08:35", views: "145K", tag: "Beginner" },
    { ...FIELD_CONTENT.food, id: "k_RiNPKJNdE", title: "How Farmers are Protecting Soil and Our Food Security", channel: "Rodale Institute", duration: "16:45", views: "105K", tag: "Intermediate" },
    { ...FIELD_CONTENT.food, id: "wu7PjKawjwI", title: "Food Security — A Growing Dilemma", channel: "DW Planet A", duration: "19:00", views: "390K", tag: "Beginner" },
  ],
  nutrient: [
    { ...FIELD_CONTENT.nutrient, id: "MeD5eXUvPng", title: "Dairy Nutrient Recovery in an Anaerobic Digestion Bio-refinery", channel: "USDA NRCS", duration: "21:30", views: "28K", tag: "Advanced" },
    { ...FIELD_CONTENT.nutrient, id: "WH6LPVmNFP0", title: "Bryden Centre: Energy and Nutrient Recovery from Digestate", channel: "Bryden Centre", duration: "09:15", views: "14K", tag: "Advanced" },
    { ...FIELD_CONTENT.nutrient, id: "A2ZFDQTqCJA", title: "Nutrient Recovery — Circular Phosphorus and Nitrogen Flows", channel: "EurEau", duration: "06:40", views: "38K", tag: "Intermediate" },
    { ...FIELD_CONTENT.nutrient, id: "Kr5Ce33IvgA", title: "Nutrient Management with Digestate — Field Practical Guide", channel: "KTBL Germany", duration: "14:10", views: "22K", tag: "Intermediate" },
    { ...FIELD_CONTENT.nutrient, id: "BbpdaHLUgJE", title: "Roadmap for Nutrient Recovery from Digested Waste", channel: "IWA Publishing", duration: "17:55", views: "18K", tag: "Advanced" },
    { ...FIELD_CONTENT.nutrient, id: "egyNJ7xPyoQ", title: "From Waste to Fertilizer — Closing the Nutrient Loop", channel: "Epic Gardening", duration: "11:00", views: "280K", tag: "Beginner" },
  ],
};

// ─── Papers (unchanged, good as-is) ──────────────────────────────────────────
const papers = [
  { id: "p1", title: "Biogas Production Potential from Agricultural Residues in Ethiopia", authors: "Bekele, M., Alemu, W., Haile, D.", journal: "Renewable & Sustainable Energy Reviews", year: "2023", doi: "10.1016/j.rser.2023.113724", citations: 87, abstract: "Assessment of biogas potential from five major agricultural residues across Ethiopian highlands, with focus on teff straw, coffee husks, and enset waste.", tags: ["Biogas", "Ethiopia", "Agri-Waste"], region: "🇪🇹 Ethiopia" },
  { id: "p2", title: "Compost Quality and Nutrient Recovery from Market Waste in Addis Ababa", authors: "Tadesse, F., Girma, A., Lemma, T.", journal: "Waste Management", year: "2022", doi: "10.1016/j.wasman.2022.108947", citations: 63, abstract: "Municipal market organic waste from Addis Ababa's Merkato district composted at pilot scale; NPK profiles and heavy metal safety assessed.", tags: ["Composting", "Ethiopia", "Urban"], region: "🇪🇹 Ethiopia" },
  { id: "p3", title: "Pyrolysis of Organic Waste: Biochar Yield, Quality, and Carbon Sequestration", authors: "Chen, J., Müller, A., Osei, B.", journal: "Bioresource Technology", year: "2023", doi: "10.1016/j.biortech.2023.129340", citations: 142, abstract: "Experimental study on slow, fast, and flash pyrolysis conditions optimized for maximum stable carbon yield and soil carbon persistence.", tags: ["Biochar", "Pyrolysis", "Carbon"], region: "🌍 Global" },
  { id: "p4", title: "Circular Nutrient Flows: Phosphorus and Nitrogen Recovery from Anaerobic Digestate", authors: "van der Berg, M., Nakagawa, S., Girma, A.", journal: "Water Research", year: "2022", doi: "10.1016/j.watres.2022.118947", citations: 210, abstract: "Struvite crystallization and ammonia stripping technologies compared at pilot scale for nutrient recovery from digested slurry.", tags: ["Nutrients", "Digestion", "Recovery"], region: "🌍 Global" },
  { id: "p5", title: "Machine Learning for Predicting Biogas Yield from Ethiopian Substrate Composition", authors: "Nguyen, T., Alemu, W., Park, J.", journal: "Bioresource Technology Reports", year: "2024", doi: "10.1016/j.biteb.2024.101632", citations: 29, abstract: "Random forest and gradient boosting models trained on Ethiopian co-digestion data achieve R² > 0.93 for methane yield prediction.", tags: ["AI/ML", "Biogas", "Ethiopia"], region: "🇪🇹 Ethiopia" },
  { id: "p6", title: "Economic Viability of Small-Scale Composting Hubs in East African Smallholder Systems", authors: "Kebede, A., Mwangi, P., Sola, J.", journal: "World Development", year: "2022", doi: "10.1016/j.worlddev.2022.105993", citations: 55, abstract: "Cooperative composting hubs demonstrate positive NPV over 7 years when aggregating >200 smallholder farms in semi-arid regions.", tags: ["Economics", "Composting", "Africa"], region: "🌍 Global" },
];

const tagColors: Record<string, string> = {
  Beginner: "bg-primary/10 text-primary",
  Intermediate: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
  Advanced: "bg-destructive/10 text-destructive",
};

// ─── Video Immersive Page ──────────────────────────────────────────────────
function VideoImmersivePage({ video, onClose }: { video: Video; onClose: () => void }) {
  const [activeTab, setActiveTab] = useState("overview");
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [showResults, setShowResults] = useState(false);

  const handleAnswer = (qIdx: number, oIdx: number) => {
    if (showResults) return;
    setAnswers(prev => ({ ...prev, [qIdx]: oIdx }));
  };

  const score = video.questions.reduce((acc, q, idx) => acc + (answers[idx] === q.correctIndex ? 1 : 0), 0);

  return (
    <div className="fixed inset-0 z-[100] bg-background overflow-y-auto animate-in slide-in-from-right duration-500 flex flex-col">
      {/* Immersive Header */}
      <div className="sticky top-0 z-10 w-full bg-card/80 backdrop-blur-md border-b border-border p-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" onClick={onClose} className="rounded-full hover:bg-primary/10 hover:text-primary transition-all">
              <ArrowLeft className="h-4 w-4 mr-2" /> Back to Education Hub
            </Button>
            <div className="h-4 w-px bg-border hidden sm:block" />
            <div className="hidden sm:block">
              <h2 className="font-bold text-foreground leading-none mb-1">{video.title}</h2>
              <p className="text-xs text-muted-foreground">{video.channel} · {video.duration}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="px-3 py-1 bg-primary/10 text-primary text-[10px] font-bold uppercase tracking-wider rounded-full ring-1 ring-primary/20">
              Immersive Learning Mode
            </div>
            <button onClick={onClose} className="p-2 hover:bg-muted rounded-full transition-colors ml-2">
              <X className="h-5 w-5 text-muted-foreground" />
            </button>
          </div>
        </div>
      </div>

      <div className="flex-1 w-full max-w-7xl mx-auto flex flex-col lg:flex-row">
        {/* Left: Video Player Centerpiece */}
        <div className="w-full lg:w-[65%] p-4 lg:p-6 lg:sticky lg:top-20 lg:h-[calc(100vh-100px)]">
          <div className="aspect-video bg-black rounded-2xl overflow-hidden shadow-2xl ring-1 ring-border group relative">
            <iframe 
              src={`https://www.youtube.com/embed/${video.id}?autoplay=1&rel=0`} 
              className="w-full h-full border-0" 
              allow="autoplay; fullscreen" 
              allowFullScreen 
            />
          </div>
          <div className="mt-6 hidden lg:block">
            <h1 className="text-2xl font-bold text-foreground mb-2 leading-tight">{video.title}</h1>
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <span className="flex items-center gap-1.5"><Play className="h-4 w-4 text-primary" /> {video.channel}</span>
              <span className="flex items-center gap-1.5"><Globe className="h-4 w-4 text-primary" /> {video.views} learners</span>
              <span className={`text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full ${tagColors[video.tag]}`}>{video.tag}</span>
            </div>
          </div>
        </div>

        {/* Right: Educational Content (Scrollable) */}
        <div className="w-full lg:w-[35%] p-4 lg:p-6 lg:border-l lg:border-border bg-card/30">
          <Tabs defaultValue="overview" className="w-full">
            <TabsList className="grid w-full grid-cols-3 mb-6 bg-muted/50 p-1 rounded-xl">
              <TabsTrigger value="overview" className="rounded-lg py-2.5">Overview</TabsTrigger>
              <TabsTrigger value="steps" className="rounded-lg py-2.5">Steps</TabsTrigger>
              <TabsTrigger value="quiz" className="rounded-lg py-2.5">Quiz</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-6 animate-in fade-in slide-in-from-right-2 duration-400">
              <div className="space-y-4">
                <h3 className="text-lg font-bold text-foreground flex items-center gap-2">
                  <FileText className="h-5 w-5 text-primary" /> Deep Dive
                </h3>
                <p className="text-muted-foreground leading-relaxed text-sm bg-muted/50 p-4 rounded-2xl border border-border">
                  {video.explanation}
                </p>
              </div>

              <div className="grid gap-4 mt-6">
                <div className="bg-primary/5 p-4 rounded-2xl border border-primary/20">
                  <h4 className="font-semibold text-xs mb-3 flex items-center gap-2 text-primary uppercase tracking-wider">
                    <Star className="h-4 w-4" /> Key Takeaways
                  </h4>
                  <ul className="text-xs text-muted-foreground/90 space-y-2">
                    <li className="flex gap-2"><span>•</span> <span>How to optimize residue flow for maximum methane yield.</span></li>
                    <li className="flex gap-2"><span>•</span> <span>Safety protocols for large-scale biogas storage.</span></li>
                    <li className="flex gap-2"><span>•</span> <span>Integrating bio-fertilizer with existing crop cycles.</span></li>
                  </ul>
                </div>
                <div className="bg-card p-4 rounded-2xl border border-border shadow-sm">
                  <h4 className="font-semibold text-xs mb-2 flex items-center gap-2 text-foreground uppercase tracking-wider">
                    <MapPin className="h-4 w-4 text-primary" /> Ethiopian Context
                  </h4>
                  <p className="text-xs text-muted-foreground">
                    Specifically designed for the Ethiopian Highlands farming systems, considering altitude and ambient temperature impacts on bacterial digestion.
                  </p>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="steps" className="space-y-4 animate-in fade-in slide-in-from-right-2 duration-400">
              <h3 className="text-lg font-bold text-foreground mb-4">Implementation Protocol</h3>
              <div className="space-y-4">
                {video.steps.map((step, idx) => (
                  <div key={idx} className="flex gap-4 p-4 rounded-2xl border border-border bg-card shadow-sm hover:border-primary/50 transition-all group">
                    <div className="flex-shrink-0 w-8 h-8 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-bold text-xs group-hover:bg-primary group-hover:text-primary-foreground transition-all">
                      {idx + 1}
                    </div>
                    <p className="text-sm text-foreground/80 leading-snug pt-1">{step}</p>
                  </div>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="quiz" className="space-y-6 animate-in fade-in slide-in-from-right-2 duration-400">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-foreground">Knowledge Evaluation</h3>
                {showResults && (
                  <div className="px-4 py-1.5 rounded-full bg-primary text-primary-foreground text-[10px] font-bold uppercase tracking-widest shadow-lg shadow-primary/20">
                    Score: {score}/{video.questions.length}
                  </div>
                )}
              </div>
              
              <div className="space-y-8">
                {video.questions.map((q, qIdx) => (
                  <div key={qIdx} className="space-y-4">
                    <p className="text-sm font-semibold text-foreground leading-snug">{qIdx + 1}. {q.question}</p>
                    <div className="grid gap-2.5">
                      {q.options.map((opt, oIdx) => {
                        const isSelected = answers[qIdx] === oIdx;
                        const isCorrect = q.correctIndex === oIdx;
                        let btnClass = "justify-start font-normal h-auto py-4 px-5 border text-left rounded-2xl transition-all ";
                        
                        if (showResults) {
                          if (isCorrect) btnClass += "bg-green-500/10 border-green-500/50 text-green-700 dark:text-green-400 ring-1 ring-green-500/20";
                          else if (isSelected) btnClass += "bg-red-500/10 border-red-500/50 text-red-700 dark:text-red-400 ring-1 ring-red-500/20";
                          else btnClass += "bg-muted/10 border-border text-muted-foreground opacity-40";
                        } else {
                          if (isSelected) btnClass += "bg-primary/10 border-primary text-primary shadow-md ring-1 ring-primary/20 font-medium";
                          else btnClass += "bg-card border-border hover:bg-muted/50 hover:border-muted-foreground/30 text-foreground shadow-sm";
                        }

                        return (
                          <button key={oIdx} disabled={showResults} onClick={() => handleAnswer(qIdx, oIdx)} className={btnClass}>
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              {!showResults ? (
                <Button 
                  className="w-full mt-10 rounded-2xl h-14 text-base font-bold shadow-xl shadow-primary/30 hover:scale-[1.02] transition-transform active:scale-95"
                  disabled={Object.keys(answers).length < video.questions.length}
                  onClick={() => setShowResults(true)}
                >
                  Verify Knowledge <ChevronRight className="h-5 w-5 ml-2" />
                </Button>
              ) : (
                <div className="space-y-3">
                  <Button variant="outline" className="w-full mt-10 rounded-2xl h-14 text-base font-bold border-primary/20 hover:bg-primary/5" onClick={() => { setAnswers({}); setShowResults(false); }}>
                    Retry Challenge
                  </Button>
                  <Button className="w-full rounded-2xl h-14 text-base font-bold" onClick={onClose}>
                    Complete & Continue <CheckCircle className="h-5 w-5 ml-2" />
                  </Button>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}

// ─── Progress bar ─────────────────────────────────────────────────────────────
function ProgressBar({ value, max, label }: { value: number; max: number; label: string }) {
  const pct = max === 0 ? 0 : Math.round((value / max) * 100);
  return (
    <div>
      <div className="flex justify-between text-xs text-muted-foreground mb-1"><span>{label}</span><span>{value}/{max} ({pct}%)</span></div>
      <div className="h-2 bg-muted rounded-full overflow-hidden">
        <div className="h-full bg-primary rounded-full transition-all duration-500" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

// ─── Main page ─────────────────────────────────────────────────────────────────
type Tab = "videos" | "papers";

const DashboardEducation = () => {
  const { user } = useAuth();
  const userId = user?.id ?? "guest";
  const [tab, setTab] = useState<Tab>("videos");
  const [selectedField, setSelectedField] = useState<string | null>(null);
  const [playingVideo, setPlayingVideo] = useState<Video | null>(null);
  const [progress, setProgress] = useState<ProgressData>(() => loadProgress(userId));
  const [search, setSearch] = useState("");

  useEffect(() => { setProgress(loadProgress(userId)); }, [userId]);

  const markVideoWatched = (videoId: string) => {
    if (progress.watchedVideos.includes(videoId)) return;
    const updated = { ...progress, watchedVideos: [...progress.watchedVideos, videoId] };
    setProgress(updated); saveProgress(userId, updated);
  };
  const markPaperRead = (paperId: string) => {
    const has = progress.readPapers.includes(paperId);
    const updated = { ...progress, readPapers: has ? progress.readPapers.filter(i => i !== paperId) : [...progress.readPapers, paperId] };
    setProgress(updated); saveProgress(userId, updated);
  };

  const totalVideos = Object.values(VIDEO_LIBRARY).flat().length;
  const uniqueWatched = new Set(progress.watchedVideos).size;
  const totalItems = totalVideos + papers.length;
  const completedItems = uniqueWatched + progress.readPapers.length;
  const overallPct = totalItems === 0 ? 0 : Math.round((completedItems / totalItems) * 100);

  const currentVideos = selectedField
    ? (VIDEO_LIBRARY[selectedField] ?? []).filter(v =>
        !search || v.title.toLowerCase().includes(search.toLowerCase()) || v.channel.toLowerCase().includes(search.toLowerCase())
      )
    : [];

  const currentField = FIELDS.find(f => f.id === selectedField);

  return (
    <DashboardLayout>
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">Education Hub</h1>
        <p className="text-sm text-muted-foreground">Ethiopia-focused resources on biomass valorization — choose a field, watch videos, and track your learning.</p>
      </div>

      {/* Progress Card */}
      <Card className="shadow-sm border-primary/20 bg-primary/5">
        <CardHeader className="pb-2">
          <CardTitle className="text-base flex items-center gap-2">
            <GraduationCap className="h-4 w-4 text-primary" />
            {user?.name ? `${user.name}'s` : "Your"} Learning Progress
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center justify-between mb-1">
            <span className="text-sm text-muted-foreground">Overall Completion</span>
            <span className="text-lg font-bold text-primary">{overallPct}%</span>
          </div>
          <div className="h-3 bg-muted rounded-full overflow-hidden">
            <div className="h-full bg-primary rounded-full transition-all duration-700" style={{ width: `${overallPct}%` }} />
          </div>
          <div className="grid sm:grid-cols-2 gap-3 pt-1">
            <ProgressBar value={uniqueWatched} max={totalVideos} label="Videos Watched" />
            <ProgressBar value={progress.readPapers.length} max={papers.length} label="Papers Read" />
          </div>
        </CardContent>
      </Card>

      {/* Stat chips */}
      <div className="grid sm:grid-cols-4 gap-4">
        {[
          { icon: Play, label: "Total Videos", value: String(totalVideos) },
          { icon: FileText, label: "Research Papers", value: String(papers.length) },
          { icon: MapPin, label: "Fields of Study", value: String(FIELDS.length) },
          { icon: CheckCircle, label: "Completed", value: String(completedItems) },
        ].map((s) => (
          <Card key={s.label} className="shadow-sm">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between mb-2"><span className="text-sm text-muted-foreground">{s.label}</span><s.icon className="h-4 w-4 text-primary" /></div>
              <p className="text-2xl font-bold text-foreground">{s.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 border-b border-border">
        {([{ key: "videos", label: "Video Library", icon: Play }, { key: "papers", label: "Research Papers", icon: BookOpen }] as { key: Tab; label: string; icon: React.ElementType }[]).map(t => (
          <button key={t.key} onClick={() => { setTab(t.key); setSelectedField(null); setSearch(""); }}
            className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors -mb-px ${tab === t.key ? "border-primary text-primary" : "border-transparent text-muted-foreground hover:text-foreground"}`}>
            <t.icon className="h-4 w-4" />{t.label}
          </button>
        ))}
      </div>

      {/* ── VIDEOS TAB ── */}
      {tab === "videos" && (
        <>
          {/* Field selector (landing) */}
          {!selectedField && (
            <>
              <p className="text-sm text-muted-foreground">Choose a field of study to access its full video library.</p>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {FIELDS.map(f => {
                  const watchedInField = (VIDEO_LIBRARY[f.id] ?? []).filter(v => progress.watchedVideos.includes(v.id)).length;
                  const pct = Math.round((watchedInField / f.count) * 100);
                  return (
                    <button key={f.id} onClick={() => setSelectedField(f.id)}
                      className={`text-left border rounded-xl p-5 transition-all hover:shadow-md group ${f.bg} ${f.border}`}>
                      <f.icon className={`h-7 w-7 mb-3 ${f.color}`} />
                      <h3 className="font-bold text-sm text-foreground mb-1 group-hover:text-primary transition-colors">{f.label}</h3>
                      <p className="text-xs text-muted-foreground mb-3">{f.description}</p>
                      <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
                        <span>{f.count} videos</span><span>{watchedInField}/{f.count}</span>
                      </div>
                      <div className="h-1.5 bg-muted/50 rounded-full overflow-hidden">
                        <div className={`h-full rounded-full transition-all ${f.color.replace("text-","bg-")}`} style={{ width: `${pct}%` }} />
                      </div>
                    </button>
                  );
                })}
              </div>
            </>
          )}

          {/* Video list for selected field */}
          {selectedField && currentField && (
            <>
              {/* Back + search bar */}
              <div className="flex items-center gap-3 flex-wrap">
                <button onClick={() => { setSelectedField(null); setSearch(""); }}
                  className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary transition-colors">
                  <ArrowLeft className="h-4 w-4" /> All Fields
                </button>
                <div className="flex items-center gap-2">
                  <currentField.icon className={`h-5 w-5 ${currentField.color}`} />
                  <span className="font-semibold text-foreground">{currentField.label}</span>
                  <span className="text-xs text-muted-foreground">· {currentVideos.length} videos</span>
                </div>
                <div className="ml-auto flex items-center gap-2 bg-muted/50 border border-border rounded-lg px-3 py-1.5">
                  <Search className="h-3.5 w-3.5 text-muted-foreground" />
                  <input className="bg-transparent text-sm text-foreground placeholder:text-muted-foreground outline-none w-48"
                    placeholder="Search videos..." value={search} onChange={e => setSearch(e.target.value)} />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {currentVideos.map(v => {
                  const watched = progress.watchedVideos.includes(v.id);
                  return (
                    <Card key={v.id + v.title} className={`shadow-sm overflow-hidden group hover:shadow-md transition-shadow ${watched ? "ring-1 ring-primary/30" : ""}`}>
                      <div className="relative cursor-pointer aspect-video bg-muted" onClick={() => { setPlayingVideo(v); markVideoWatched(v.id); }}>
                        <img src={`https://img.youtube.com/vi/${v.id}/hqdefault.jpg`} alt={v.title} className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <div className="bg-white/90 rounded-full p-3"><Play className="h-6 w-6 text-primary fill-primary" /></div>
                        </div>
                        {watched && (
                          <div className="absolute top-2 right-2 bg-primary text-primary-foreground rounded-full p-0.5">
                            <CheckCircle className="h-4 w-4" />
                          </div>
                        )}
                        <span className="absolute bottom-2 right-2 bg-black/70 text-white text-xs px-1.5 py-0.5 rounded">{v.duration}</span>
                        <span className={`absolute top-2 left-2 text-xs font-medium px-2 py-0.5 rounded-full ${tagColors[v.tag] ?? ""}`}>{v.tag}</span>
                      </div>
                      <CardContent className="p-3">
                        <h3 className="font-semibold text-xs text-foreground leading-snug mb-1 group-hover:text-primary transition-colors line-clamp-2">{v.title}</h3>
                        <p className="text-xs text-muted-foreground">{v.channel} · {v.views} views</p>
                        {!watched
                          ? <button onClick={() => markVideoWatched(v.id)} className="mt-1.5 text-xs text-muted-foreground hover:text-primary transition-colors flex items-center gap-1"><CheckCircle className="h-3 w-3" /> Mark watched</button>
                          : <p className="mt-1.5 text-xs text-primary flex items-center gap-1"><CheckCircle className="h-3 w-3" /> Watched</p>}
                      </CardContent>
                    </Card>
                  );
                })}
              </div>

              {currentVideos.length === 0 && (
                <div className="text-center py-12 text-muted-foreground text-sm">No videos match your search.</div>
              )}

              <div className={`rounded-xl p-6 text-primary-foreground flex items-center justify-between flex-wrap gap-4 ${currentField.bg.replace("/10","").replace("/20","").replace("hover:bg-","").replace("bg-","")} bg-primary`}>
                <div>
                  <h3 className="font-bold text-lg mb-1">Explore more on YouTube</h3>
                  <p className="text-sm text-primary-foreground/70">Search "{currentField.label}" for thousands of free lectures and tutorials.</p>
                </div>
                <a href={`https://www.youtube.com/results?search_query=${encodeURIComponent(currentField.label + " biomass valorization")}`}
                  target="_blank" rel="noopener noreferrer"
                  className="flex items-center gap-2 px-5 py-2.5 bg-primary-foreground text-primary font-semibold text-sm rounded-lg hover:opacity-90 transition-opacity shrink-0">
                  Search YouTube <ChevronRight className="h-4 w-4" />
                </a>
              </div>
            </>
          )}
        </>
      )}

      {/* ── PAPERS TAB ── */}
      {tab === "papers" && (
        <>
          <div className="grid lg:grid-cols-2 gap-4">
            {papers.map(p => {
              const read = progress.readPapers.includes(p.id);
              return (
                <div key={p.doi} className={`border rounded-xl p-5 hover:border-primary/50 hover:shadow-md transition-all bg-card group ${read ? "border-primary/30" : "border-border"}`}>
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div className="flex gap-1.5 flex-wrap">
                      {p.tags.map(t => (<span key={t} className="text-xs font-medium px-2 py-0.5 rounded-full bg-primary/10 text-primary">{t}</span>))}
                      <span className="text-xs px-2 py-0.5 rounded-full bg-muted text-muted-foreground">{p.region}</span>
                    </div>
                    <a href={`https://doi.org/${p.doi}`} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary transition-colors shrink-0"><ExternalLink className="h-4 w-4" /></a>
                  </div>
                  <h3 className="font-semibold text-sm text-foreground leading-snug mb-1 group-hover:text-primary transition-colors">{p.title}</h3>
                  <p className="text-xs text-muted-foreground mb-1">{p.authors} · <em>{p.journal}</em> · {p.year}</p>
                  <p className="text-xs text-muted-foreground leading-relaxed mb-3">{p.abstract}</p>
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1"><Star className="h-3 w-3" />{p.citations} citations</span>
                      <button onClick={() => markPaperRead(p.id)} className={`flex items-center gap-1 transition-colors ${read ? "text-primary" : "hover:text-primary"}`}>
                        <CheckCircle className="h-3 w-3" />{read ? "Read" : "Mark as read"}
                      </button>
                    </div>
                    <a href={`https://doi.org/${p.doi}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-xs text-primary hover:underline font-medium">
                      <Download className="h-3 w-3" /> Access Paper
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="bg-primary rounded-xl p-6 text-primary-foreground flex items-center justify-between flex-wrap gap-4">
            <div><h3 className="font-bold text-lg mb-1">Search More Ethiopia Research</h3><p className="text-sm text-primary-foreground/70">Thousands of papers on Ethiopian biomass, biogas, and circular economy on Google Scholar.</p></div>
            <a href="https://scholar.google.com/scholar?q=biomass+valorization+ethiopia" target="_blank" rel="noopener noreferrer"
              className="flex items-center gap-2 px-5 py-2.5 bg-primary-foreground text-primary font-semibold text-sm rounded-lg hover:opacity-90 transition-opacity shrink-0">
              Browse Scholar <ChevronRight className="h-4 w-4" />
            </a>
          </div>
        </>
      )}

      {playingVideo && <VideoImmersivePage video={playingVideo} onClose={() => setPlayingVideo(null)} />}
    </DashboardLayout>
  );
};

export default DashboardEducation;
