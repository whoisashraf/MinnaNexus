import { count } from 'drizzle-orm';
import { db } from '../db/index.ts';
import {
  auditLogs,
  communities,
  communityCollaborations,
  communityMemberships,
  eventRsvps,
  events,
  platformCategories,
  postComments,
  postReactions,
  posts,
  projectCollaborations,
  projects,
  userConnections,
  users,
} from '../db/schema.ts';

let seedPromise: Promise<void> | null = null;

export async function ensureSeeded(): Promise<void> {
  if (seedPromise) {
    return seedPromise;
  }
  seedPromise = runSeedIfEmpty().catch((err) => {
    seedPromise = null;
    console.error('Seed check error:', err);
  });
  return seedPromise;
}

async function runSeedIfEmpty(): Promise<void> {
  const existing = await db.select({ value: count() }).from(communities);
  if ((existing[0]?.value ?? 0) > 0) {
    return;
  }

  const categoryRows = [
    { name: 'AI & Machine Learning', description: 'Computer vision, NLP, and applied machine intelligence research.' },
    { name: 'Robotics & Embedded Systems', description: 'Autonomous hardware, microcontrollers, PCB design, and IoT.' },
    { name: 'Web & Cloud Engineering', description: 'Full-stack software systems, APIs, DevOps, and open source.' },
    { name: 'Cybersecurity & Networks', description: 'Network defense, cryptography, ethical hacking, and digital forensics.' },
    { name: 'Product Design & UI/UX', description: 'Human-centered design, research, prototyping, and accessibility.' },
    { name: 'Agritech & IoT', description: 'Precision farming, soil telemetry, and geospatial remote sensing.' },
    { name: 'Blockchain & FinTech', description: 'Distributed ledgers, payment rails, and digital financial inclusion.' },
  ];

  await db.insert(platformCategories).values(categoryRows).onConflictDoNothing();

  const insertedUsers = await db
    .insert(users)
    .values([
      {
        uid: 'demo-ibrahim-musa',
        email: 'demo.ibrahim@futminna.edu.ng',
        fullName: 'Ibrahim Musa',
        username: 'ibrahim_robotics',
        avatarUrl: '/src/assets/images/avatar_student_male_1796382950248.jpg',
        department: 'Computer Engineering',
        academicLevel: '500 Level',
        bio: 'Final-year Computer Engineering builder designing autonomous campus rovers, STM32 firmware, and edge telemetry nodes at Gidan Kwano.',
        interests: ['Autonomous Systems', 'Edge AI', 'Agritech Hardware', 'Precision Telemetry'],
        skills: ['Embedded C++', 'ROS2', 'PCB Design', 'STM32', 'Python'],
        learning: ['Rust Embedded', 'FPGA Verification'],
        certifications: [
          { title: 'ARM Embedded Systems Specialist', issuer: 'Arm Education', year: '2025' },
          { title: 'IEEE Hardware Innovation Finalist', issuer: 'IEEE Region 8', year: '2026' },
        ],
        collaborationInterests: ['Hardware Prototyping', 'Computer Vision Integration', 'Field Testing'],
        socialLinks: { github: 'https://github.com/futminna-robotics', linkedin: 'https://linkedin.com' },
        role: 'community_lead',
        isDemo: true,
      },
      {
        uid: 'demo-amina-bello',
        email: 'demo.amina@futminna.edu.ng',
        fullName: 'Amina Bello',
        username: 'amina_vision',
        avatarUrl: '/src/assets/images/avatar_student_female_1796382950221.jpg',
        department: 'Computer Science',
        academicLevel: '400 Level',
        bio: 'Machine learning researcher focused on lightweight computer vision models for agricultural diagnostics and low-resource African languages.',
        interests: ['Computer Vision', 'Edge AI', 'Crop Diagnostics', 'Low-Resource NLP'],
        skills: ['PyTorch', 'TensorFlow Lite', 'Python', 'OpenCV', 'FastAPI'],
        learning: ['ONNX Runtime', 'Multimodal Transformers'],
        certifications: [
          { title: 'Deep Learning Specialization', issuer: 'DeepLearning.AI', year: '2025' },
          { title: 'Data Science Nigeria Fellow', issuer: 'DSN', year: '2026' },
        ],
        collaborationInterests: ['Applied Research', 'Model Optimization', 'Hackathon Teams'],
        socialLinks: { github: 'https://github.com/amina-vision', linkedin: 'https://linkedin.com' },
        role: 'community_lead',
        isDemo: true,
      },
      {
        uid: 'demo-emeka-okafor',
        email: 'demo.emeka@futminna.edu.ng',
        fullName: 'Chukwuemeka Okafor',
        username: 'emeka_systems',
        avatarUrl: null,
        department: 'Software Engineering',
        academicLevel: '400 Level',
        bio: 'Backend and distributed systems enthusiast building campus utility APIs, transit trackers, and developer tooling for student teams.',
        interests: ['Distributed Systems', 'Open Source', 'Campus Infrastructure', 'Cloud Native'],
        skills: ['TypeScript', 'PostgreSQL', 'Node.js', 'Go', 'Docker'],
        learning: ['Kubernetes', 'GraphQL Federation'],
        certifications: [{ title: 'AWS Cloud Practitioner', issuer: 'Amazon Web Services', year: '2025' }],
        collaborationInterests: ['Open Source Mentorship', 'Backend Architecture', 'API Design'],
        socialLinks: { github: 'https://github.com/emeka-systems' },
        role: 'community_lead',
        isDemo: true,
      },
      {
        uid: 'demo-zainab-abdullahi',
        email: 'demo.zainab@futminna.edu.ng',
        fullName: 'Zainab Abdullahi',
        username: 'zainab_design',
        avatarUrl: null,
        department: 'Information & Media Technology',
        academicLevel: '300 Level',
        bio: 'Product designer crafting accessible civic and academic interfaces. Passionate about bridging engineering prototypes with real student usability.',
        interests: ['Design Systems', 'Accessibility', 'Civic Tech', 'Information Architecture'],
        skills: ['Figma', 'User Research', 'React', 'Tailwind CSS', 'Prototyping'],
        learning: ['Design Tokens', 'Motion Choreography'],
        certifications: [{ title: 'Google UX Design Certificate', issuer: 'Coursera', year: '2025' }],
        collaborationInterests: ['UI/UX Audits', 'Product Discovery', 'Design Systems'],
        socialLinks: { portfolio: 'https://futminna-design.example.org' },
        role: 'community_lead',
        isDemo: true,
      },
      {
        uid: 'demo-tunde-adeyemi',
        email: 'demo.tunde@futminna.edu.ng',
        fullName: 'Tunde Adeyemi',
        username: 'tunde_sec',
        avatarUrl: null,
        department: 'Cyber Security Science',
        academicLevel: '400 Level',
        bio: 'Cybersecurity analyst exploring campus network resilience, Linux hardening, and automated phishing detection for university portals.',
        interests: ['Network Defense', 'Threat Intelligence', 'Linux Security', 'CTF Competitions'],
        skills: ['Network Security', 'Python', 'Linux', 'Wireshark', 'Go'],
        learning: ['eBPF Telemetry', 'Cloud IAM Security'],
        certifications: [{ title: 'CompTIA Security+', issuer: 'CompTIA', year: '2025' }],
        collaborationInterests: ['Security Audits', 'CTF Practice', 'Infrastructure Hardening'],
        socialLinks: { github: 'https://github.com/tunde-sec' },
        role: 'community_lead',
        isDemo: true,
      },
      {
        uid: 'demo-fatima-suleiman',
        email: 'demo.fatima@futminna.edu.ng',
        fullName: 'Fatima Suleiman',
        username: 'fatima_geo',
        avatarUrl: null,
        department: 'Surveying & Geoinformatics',
        academicLevel: '500 Level',
        bio: 'Working at the intersection of satellite remote sensing, GIS mapping, and low-cost soil sensors across Niger State farming communities.',
        interests: ['Geospatial Intelligence', 'Agritech Hardware', 'Remote Sensing', 'Climate Tech'],
        skills: ['QGIS', 'Python', 'PostGIS', 'LoRaWAN', 'Data Visualization'],
        learning: ['Satellite Imagery ML', 'Drone Photogrammetry'],
        certifications: [{ title: 'Esri Spatial Data Science', issuer: 'Esri', year: '2025' }],
        collaborationInterests: ['Field Data Collection', 'GIS Dashboards', 'Agritech Research'],
        socialLinks: { linkedin: 'https://linkedin.com' },
        role: 'member',
        isDemo: true,
      },
    ])
    .returning();

  const [ibrahim, amina, emeka, zainab, tunde, fatima] = insertedUsers;

  const insertedCommunities = await db
    .insert(communities)
    .values([
      {
        slug: 'ai-vision-collective',
        name: 'FUT Minna AI & Vision Collective',
        category: 'AI & Machine Learning',
        description:
          'Student-led machine learning research and engineering collective building applied computer vision, NLP, and data science solutions across Gidan Kwano and Bosso.',
        mission:
          'Demystify machine intelligence through weekly paper reading groups, shared GPU workflows, and interdisciplinary research projects.',
        logoInitials: 'AI',
        coverUrl: '/src/assets/images/community_ai_lab_1796382948891.jpg',
        membershipRequirements: 'Open to all FUT Minna students interested in ML, data, or applied mathematics.',
        requiresApproval: false,
        externalLinks: {
          whatsapp: 'https://chat.whatsapp.com/demo-ai-collective',
          telegram: 'https://t.me/demo_futminna_ai',
          github: 'https://github.com/futminna-ai',
        },
        learningResources: [
          { title: 'Computer Vision Study Roadmap (CS231n Notes)', url: 'https://cs231n.github.io', type: 'Curriculum' },
          { title: 'Deploying TFLite Models on Edge Devices', url: 'https://www.tensorflow.org/lite', type: 'Guide' },
        ],
        verificationStatus: 'verified',
        isFeatured: true,
        isDemo: true,
        createdById: amina.id,
      },
      {
        slug: 'minna-robotics-lab',
        name: 'Minna Robotics & Embedded Lab',
        category: 'Robotics & Embedded Systems',
        description:
          'Hardware engineering makerspace uniting Computer Engineering, Mechatronics, and Electrical students around autonomous rovers, PCB design, and IoT sensors.',
        mission:
          'Turn theoretical control systems and embedded coursework into working physical hardware prototypes.',
        logoInitials: 'MR',
        coverUrl: '/src/assets/images/community_robotics_hardware_1796382949958.jpg',
        membershipRequirements: 'Bring curiosity for electronics, firmware, CAD, or mechanical assembly.',
        requiresApproval: false,
        externalLinks: {
          whatsapp: 'https://chat.whatsapp.com/demo-robotics-lab',
          telegram: 'https://t.me/demo_minna_robotics',
        },
        learningResources: [
          { title: 'STM32 HAL & FreeRTOS Starter Kit', url: 'https://www.st.com', type: 'Starter Repo' },
          { title: 'KiCad 8 Two-Layer PCB Design Checklist', url: 'https://www.kicad.org', type: 'Guide' },
        ],
        verificationStatus: 'verified',
        isFeatured: true,
        isDemo: true,
        createdById: ibrahim.id,
      },
      {
        slug: 'gidan-kwano-opensource',
        name: 'Gidan Kwano Open Source Guild',
        category: 'Web & Cloud Engineering',
        description:
          'Software engineers and cloud builders maintaining open-source campus tools, hosting code reviews, and preparing students for global open-source fellowships.',
        mission:
          'Cultivate production software craftsmanship and collaborative version-control habits across FUT Minna.',
        logoInitials: 'GK',
        coverUrl: '/src/assets/images/community_software_craft_1796382950234.jpg',
        membershipRequirements: 'Basic Git knowledge recommended; newcomers welcome at Saturday onboarding.',
        requiresApproval: false,
        externalLinks: {
          whatsapp: 'https://chat.whatsapp.com/demo-gk-opensource',
          github: 'https://github.com/gk-opensource',
        },
        learningResources: [
          { title: 'PostgreSQL Indexing & Query Planning Workshop', url: 'https://www.postgresql.org/docs/', type: 'Workshop' },
          { title: 'First Pull Request Guide for FUT Minna Devs', url: 'https://opensource.guide', type: 'Handbook' },
        ],
        verificationStatus: 'verified',
        isFeatured: true,
        isDemo: true,
        createdById: emeka.id,
      },
      {
        slug: 'bosso-cyber-defense',
        name: 'Bosso Cyber Defense Network',
        category: 'Cybersecurity & Networks',
        description:
          'Ethical hacking, capture-the-flag training, and defensive security research group dedicated to strengthening digital hygiene across campus.',
        mission:
          'Train ethical security practitioners through hands-on labs, blue-team drills, and responsible vulnerability research.',
        logoInitials: 'BC',
        coverUrl: '/src/assets/images/futminna_campus_hub_1796382949420.jpg',
        membershipRequirements: 'Requires lead approval and agreement to the responsible disclosure code of conduct.',
        requiresApproval: true,
        externalLinks: {
          telegram: 'https://t.me/demo_bosso_cyber',
        },
        learningResources: [
          { title: 'Web Security Academy Labs', url: 'https://portswigger.net/web-security', type: 'Labs' },
        ],
        verificationStatus: 'verified',
        isFeatured: false,
        isDemo: true,
        createdById: tunde.id,
      },
      {
        slug: 'niger-product-design',
        name: 'Niger Civic & Product Design Circle',
        category: 'Product Design & UI/UX',
        description:
          'Interface designers, UX researchers, and digital storytellers partnering with engineering communities to ship human-centered products.',
        mission:
          'Ensure student innovations are usable, accessible, and grounded in field research.',
        logoInitials: 'ND',
        coverUrl: null,
        membershipRequirements: 'Open to designers, researchers, and frontend engineers.',
        requiresApproval: false,
        externalLinks: {
          whatsapp: 'https://chat.whatsapp.com/demo-design-circle',
        },
        learningResources: [
          { title: 'WCAG AA Contrast & Design Systems Field Guide', url: 'https://www.w3.org/WAI/', type: 'Guide' },
        ],
        verificationStatus: 'verified',
        isFeatured: false,
        isDemo: true,
        createdById: zainab.id,
      },
      {
        slug: 'geospatial-agritech-forum',
        name: 'GeoSpatial & Smart Agritech Forum',
        category: 'Agritech & IoT',
        description:
          'Cross-faculty initiative combining Surveying, Agriculture, and IoT engineering to map soil health and crop resilience across Niger State.',
        mission:
          'Bridge precision spatial mapping with low-cost environmental sensing.',
        logoInitials: 'GA',
        coverUrl: null,
        membershipRequirements: 'Open to students in SAAT, SEET, SICT, and SET.',
        requiresApproval: false,
        externalLinks: {
          telegram: 'https://t.me/demo_agritech_forum',
        },
        learningResources: [
          { title: 'QGIS + PostGIS Spatial Joins Tutorial', url: 'https://qgis.org', type: 'Tutorial' },
        ],
        verificationStatus: 'pending',
        isFeatured: false,
        isDemo: true,
        createdById: fatima.id,
      },
    ])
    .returning();

  const [aiComm, roboticsComm, opensourceComm, cyberComm, designComm, agriComm] = insertedCommunities;

  // Memberships
  await db.insert(communityMemberships).values([
    { communityId: aiComm.id, userId: amina.id, role: 'lead', status: 'approved', isFollowing: true },
    { communityId: aiComm.id, userId: ibrahim.id, role: 'member', status: 'approved', isFollowing: true },
    { communityId: aiComm.id, userId: fatima.id, role: 'member', status: 'approved', isFollowing: true },
    { communityId: roboticsComm.id, userId: ibrahim.id, role: 'lead', status: 'approved', isFollowing: true },
    { communityId: roboticsComm.id, userId: amina.id, role: 'member', status: 'approved', isFollowing: true },
    { communityId: roboticsComm.id, userId: fatima.id, role: 'member', status: 'approved', isFollowing: true },
    { communityId: opensourceComm.id, userId: emeka.id, role: 'lead', status: 'approved', isFollowing: true },
    { communityId: opensourceComm.id, userId: zainab.id, role: 'admin', status: 'approved', isFollowing: true },
    { communityId: opensourceComm.id, userId: tunde.id, role: 'member', status: 'approved', isFollowing: true },
    { communityId: cyberComm.id, userId: tunde.id, role: 'lead', status: 'approved', isFollowing: true },
    { communityId: cyberComm.id, userId: emeka.id, role: 'member', status: 'approved', isFollowing: true },
    { communityId: designComm.id, userId: zainab.id, role: 'lead', status: 'approved', isFollowing: true },
    { communityId: designComm.id, userId: emeka.id, role: 'member', status: 'approved', isFollowing: true },
    { communityId: agriComm.id, userId: fatima.id, role: 'lead', status: 'approved', isFollowing: true },
    { communityId: agriComm.id, userId: amina.id, role: 'member', status: 'approved', isFollowing: true },
  ]);

  // User Connections
  await db.insert(userConnections).values([
    { requesterId: ibrahim.id, recipientId: amina.id, kind: 'connect', status: 'accepted' },
    { requesterId: emeka.id, recipientId: zainab.id, kind: 'connect', status: 'accepted' },
    { requesterId: amina.id, recipientId: fatima.id, kind: 'connect', status: 'accepted' },
    { requesterId: tunde.id, recipientId: emeka.id, kind: 'follow', status: 'accepted' },
  ]);

  // Community Collaborations
  await db.insert(communityCollaborations).values([
    {
      sourceCommunityId: aiComm.id,
      targetCommunityId: roboticsComm.id,
      title: 'Autonomous Campus Delivery & Vision Pipeline',
      initiativeType: 'Shared Project',
      description: 'Joint hardware-software initiative pairing ROS2 rover navigation with edge computer vision obstacle detection.',
      status: 'active',
    },
    {
      sourceCommunityId: opensourceComm.id,
      targetCommunityId: designComm.id,
      title: 'FUT Minna Open Civic Design & Code Sprint',
      initiativeType: 'Joint Hackathon',
      description: '48-hour collaborative build pairing UI/UX designers with backend & frontend engineers on campus utility tools.',
      status: 'active',
    },
    {
      sourceCommunityId: aiComm.id,
      targetCommunityId: agriComm.id,
      title: 'Niger State Sorghum & Maize Spectral Mapping',
      initiativeType: 'Research Partnership',
      description: 'Combining drone imagery with TensorFlow Lite crop stress classifiers for local extension workers.',
      status: 'active',
    },
  ]);

  // Projects
  const insertedProjects = await db
    .insert(projects)
    .values([
      {
        ownerId: ibrahim.id,
        communityId: roboticsComm.id,
        name: 'Kwanobot Autonomous Campus Rover',
        description:
          'Four-wheel autonomous ground rover engineered for Gidan Kwano campus path navigation and sensor telemetry collection.',
        problemStatement:
          'Moving lab equipment and environmental sensor arrays across the expansive Gidan Kwano campus requires manual transport and lacks automated field logging.',
        proposedSolution:
          'An aluminum-chassis rover running ROS2 on Jetson Nano paired with STM32 motor control, ultrasonic arrays, and monocular vision lane tracking.',
        category: 'Robotics & Embedded Systems',
        technologies: ['ROS2', 'STM32', 'Embedded C++', 'OpenCV', 'Python'],
        neededSkills: ['Computer Vision', 'ROS2 Navigation', '3D CAD'],
        repoUrl: 'https://github.com/futminna-robotics/kwanobot',
        demoUrl: '',
        mediaUrl: '/src/assets/images/community_robotics_hardware_1796382949958.jpg',
        status: 'In Progress',
        seekingContributors: true,
        isDemo: true,
      },
      {
        ownerId: emeka.id,
        communityId: opensourceComm.id,
        name: 'MinnaTransit Live Shuttle Tracker',
        description:
          'Lightweight GPS shuttle arrival estimator connecting Bosso and Gidan Kwano bus stops with real-time crowd capacity updates.',
        problemStatement:
          'Students commuting between Bosso and Gidan Kwano campuses face unpredictable bus wait times without live schedule visibility.',
        proposedSolution:
          'Low-bandwidth progressive web app fed by driver/bus-marshal telemetry pings, caching route ETAs for slow 3G connections.',
        category: 'Web & Cloud Engineering',
        technologies: ['TypeScript', 'React', 'PostgreSQL', 'Node.js', 'Go'],
        neededSkills: ['UI/UX Design', 'React', 'Geolocation APIs'],
        repoUrl: 'https://github.com/gk-opensource/minnatransit',
        demoUrl: '',
        mediaUrl: '/src/assets/images/community_software_craft_1796382950234.jpg',
        status: 'Beta',
        seekingContributors: true,
        isDemo: true,
      },
      {
        ownerId: amina.id,
        communityId: aiComm.id,
        name: 'SorghumSight Edge Crop Classifier',
        description:
          'Offline-capable mobile vision model detecting leaf blight and nitrogen deficiency in sorghum and maize farms around Minna.',
        problemStatement:
          'Smallholder farmers near Niger State lack rapid, offline diagnostic tools when crop infections emerge mid-season.',
        proposedSolution:
          'Quantized MobileNetV3 model compiled to TensorFlow Lite (<6MB) with Hausa and English audio-visual guidance.',
        category: 'AI & Machine Learning',
        technologies: ['PyTorch', 'TensorFlow Lite', 'Python', 'QGIS'],
        neededSkills: ['Mobile Flutter/React Native', 'Agronomy Labeling', 'LoRaWAN'],
        repoUrl: 'https://github.com/futminna-ai/sorghumsight',
        demoUrl: '',
        mediaUrl: '/src/assets/images/community_ai_lab_1796382948891.jpg',
        status: 'In Progress',
        seekingContributors: true,
        isDemo: true,
      },
      {
        ownerId: tunde.id,
        communityId: cyberComm.id,
        name: 'CampusSec Phishing & Portal Guard',
        description:
          'Open threat feed and browser extension alerting students to lookalike scholarship scams and credential-harvesting links.',
        problemStatement:
          'Fake hostel, bursary, and scholarship links circulate rapidly across student group chats every semester.',
        proposedSolution:
          'Community-verified domain allowlist and heuristic URL analyzer with instant reporting back to the cyber defense team.',
        category: 'Cybersecurity & Networks',
        technologies: ['TypeScript', 'Python', 'Linux', 'Wireshark'],
        neededSkills: ['Browser Extensions', 'FastAPI', 'UX Copywriting'],
        repoUrl: 'https://github.com/tunde-sec/campussec-guard',
        demoUrl: '',
        mediaUrl: null,
        status: 'Beta',
        seekingContributors: true,
        isDemo: true,
      },
      {
        ownerId: zainab.id,
        communityId: designComm.id,
        name: 'LectureVault Searchable Study Index',
        description:
          'Structured peer-curated archive of past questions, lab manuals, and reading guides organized by department and course code.',
        problemStatement:
          'Valuable study materials get buried inside ephemeral WhatsApp and Telegram threads every academic session.',
        proposedSolution:
          'Clean searchable repository with department-level tagging, accessibility checks, and verified course coordinator reviews.',
        category: 'Product Design & UI/UX',
        technologies: ['Figma', 'React', 'Tailwind CSS', 'PostgreSQL'],
        neededSkills: ['Full-Text Search', 'Backend API', 'Content Moderation'],
        repoUrl: 'https://github.com/gk-opensource/lecturevault',
        demoUrl: '',
        mediaUrl: null,
        status: 'Completed',
        seekingContributors: false,
        isDemo: true,
      },
    ])
    .returning();

  const [roverProj, transitProj, sorghumProj, secProj] = insertedProjects;

  await db.insert(projectCollaborations).values([
    {
      projectId: roverProj.id,
      userId: amina.id,
      roleRequested: 'Computer Vision Engineer',
      pitch: 'Integrating lightweight depth-free obstacle segmentation onto the Jetson Nano.',
      status: 'accepted',
    },
    {
      projectId: transitProj.id,
      userId: zainab.id,
      roleRequested: 'Product Designer',
      pitch: 'Designing the low-data mobile timetable and stop arrival card views.',
      status: 'accepted',
    },
    {
      projectId: sorghumProj.id,
      userId: fatima.id,
      roleRequested: 'Geospatial Field Lead',
      pitch: 'Mapping farm plot coordinates in Bosso and Maikunkele via QGIS.',
      status: 'accepted',
    },
    {
      projectId: secProj.id,
      userId: emeka.id,
      roleRequested: 'Backend API Maintainer',
      pitch: 'Happy to help harden the blocklist API and PostgreSQL schema.',
      status: 'pending',
    },
  ]);

  // Exchange Posts
  const insertedPosts = await db
    .insert(posts)
    .values([
      {
        authorId: amina.id,
        communityId: aiComm.id,
        postType: 'Project Proposal',
        category: 'AI & Machine Learning',
        title: 'Building an open Hausa/Nupe voice dataset for agricultural advisories',
        body: 'We have 400+ sorghum disease images labeled, but farmers need spoken local-language feedback. Looking for linguists, mobile devs, and SICT students to co-design a 2-week recording sprint.',
        tags: ['NLP', 'Agritech', 'Dataset', 'Edge AI'],
        isDemo: true,
      },
      {
        authorId: ibrahim.id,
        communityId: roboticsComm.id,
        postType: 'Technical Question',
        category: 'Robotics & Embedded Systems',
        title: 'Best low-power LoRaWAN transceiver pairing for Gidan Kwano farm plots?',
        body: 'Testing soil moisture telemetry 1.8km behind the SEET complex. Comparing SX1278 vs SX1262 modules on solar LiFePO4 cells—has anyone benchmarked packet loss through dense savannah foliage?',
        tags: ['LoRaWAN', 'STM32', 'Hardware', 'Telemetry'],
        isDemo: true,
      },
      {
        authorId: emeka.id,
        communityId: opensourceComm.id,
        postType: 'Learning Resource',
        category: 'Web & Cloud Engineering',
        title: 'Annotated PostgreSQL indexing guide from Saturday backend workshop',
        body: 'Compiled all EXPLAIN ANALYZE examples, GIN index patterns for JSONB skill arrays, and connection pooling notes from our Gidan Kwano session so students who missed it can catch up.',
        tags: ['PostgreSQL', 'Backend', 'Indexing', 'Open Source'],
        isDemo: true,
      },
      {
        authorId: zainab.id,
        communityId: designComm.id,
        postType: 'Research Discussion',
        category: 'Product Design & UI/UX',
        title: 'Why campus web tools fail on 3G Android devices—and 5 layout fixes',
        body: 'Tested 6 student-built web apps across Bosso hostel networks. Oversized hero images and un-cached JS bundles added 11s to first paint. Sharing our lightweight component checklist.',
        tags: ['Performance', 'UX Research', 'Accessibility'],
        isDemo: true,
      },
      {
        authorId: tunde.id,
        communityId: cyberComm.id,
        postType: 'Announcement',
        category: 'Cybersecurity & Networks',
        title: 'Bosso Cyber Defense Blue-Team Lab opens registration for 200L–400L',
        body: 'Weekly practical sessions covering packet capture triage, Linux privilege auditing, and securing student project APIs before demo day.',
        tags: ['Security', 'Linux', 'Announcement'],
        isDemo: true,
      },
      {
        authorId: fatima.id,
        communityId: agriComm.id,
        postType: 'Collaboration Request',
        category: 'Agritech & IoT',
        title: 'Seeking React/Mapbox or D3 developer for Niger Basin flood risk visualizer',
        body: 'We already have clean GeoJSON elevation layers and historical rainfall series from Surveying & Geoinformatics. Need a frontend engineer to build an interactive map layer explorer.',
        tags: ['Geospatial', 'Visualization', 'Climate Tech'],
        isDemo: true,
      },
    ])
    .returning();

  const [post1, post2, post3] = insertedPosts;

  await db.insert(postComments).values([
    {
      postId: post1.id,
      authorId: fatima.id,
      body: 'Count us in from Surveying & Geoinformatics—we visit three farming cooperatives near Maikunkele every fortnight and can coordinate audio validation.',
    },
    {
      postId: post1.id,
      authorId: zainab.id,
      body: 'I can help prototype the voice-prompt mobile screen so recording takes fewer than 3 taps.',
    },
    {
      postId: post2.id,
      authorId: fatima.id,
      body: 'We saw markedly better link budget with SX1262 at +22dBm using a 5dBi omni antenna mounted at 2.5m height.',
    },
    {
      postId: post3.id,
      authorId: tunde.id,
      body: 'The parameterized query checklist at the end is gold—sharing with our security lab cohort.',
    },
  ]);

  await db.insert(postReactions).values([
    { postId: post1.id, userId: ibrahim.id, reactionType: 'upvote' },
    { postId: post1.id, userId: fatima.id, reactionType: 'upvote' },
    { postId: post1.id, userId: zainab.id, reactionType: 'insightful' },
    { postId: post2.id, userId: amina.id, reactionType: 'upvote' },
    { postId: post3.id, userId: zainab.id, reactionType: 'bookmark' },
    { postId: post3.id, userId: ibrahim.id, reactionType: 'upvote' },
  ]);

  // Events & Opportunities
  const now = Date.now();
  const day = 24 * 60 * 60 * 1000;

  const insertedEvents = await db
    .insert(events)
    .values([
      {
        organizerCommunityId: aiComm.id,
        createdById: amina.id,
        title: 'FUT Minna Applied AI & Robotics Inter-Community Hackathon',
        eventType: 'Hackathon',
        category: 'AI & Machine Learning',
        description:
          '36-hour cross-faculty build sprint bringing together ML researchers, embedded hardware builders, and UI/UX designers to solve campus and Niger State infrastructure challenges.',
        venue: 'SICT Auditorium, Gidan Kwano Campus',
        startsAt: new Date(now + 6 * day),
        registrationUrl: 'https://futminna-ecosystem.example.org/hackathon',
        isFeatured: true,
        isDemo: true,
      },
      {
        organizerCommunityId: opensourceComm.id,
        createdById: emeka.id,
        title: 'PostgreSQL & Production REST API Engineering Workshop',
        eventType: 'Workshop',
        category: 'Web & Cloud Engineering',
        description:
          'Hands-on session covering relational schema design, query optimization, role-based access control, and deploying full-stack student apps.',
        venue: 'SEET Innovation Lab 2, Gidan Kwano',
        startsAt: new Date(now + 3 * day),
        registrationUrl: '',
        isFeatured: true,
        isDemo: true,
      },
      {
        organizerCommunityId: roboticsComm.id,
        createdById: ibrahim.id,
        title: 'PCB Layout & Autonomous Sensor Fusion Bootcamp',
        eventType: 'Bootcamp',
        category: 'Robotics & Embedded Systems',
        description:
          'Two-day hardware clinic covering KiCad schematic capture, motor driver protection, and calibrating IMU + lidar streams.',
        venue: 'Mechatronics Workshop, Gidan Kwano',
        startsAt: new Date(now + 10 * day),
        registrationUrl: '',
        isFeatured: false,
        isDemo: true,
      },
      {
        organizerCommunityId: cyberComm.id,
        createdById: tunde.id,
        title: 'Bosso Campus CTF & Defensive Security Seminar',
        eventType: 'Seminar',
        category: 'Cybersecurity & Networks',
        description:
          'Guided walkthrough of web exploitation defenses, TLS configuration, and responsible vulnerability disclosure for student developers.',
        venue: 'Bosso Campus Lecture Theatre B',
        startsAt: new Date(now + 14 * day),
        registrationUrl: '',
        isFeatured: false,
        isDemo: true,
      },
      {
        organizerCommunityId: designComm.id,
        createdById: zainab.id,
        title: '2026 West Africa Civic Tech & Student Innovation Fellowship',
        eventType: 'Internship',
        category: 'Product Design & UI/UX',
        description:
          'Paid 12-week remote engineering & product design internship open to 300L and 400L FUT Minna students with portfolio projects.',
        venue: 'Online / Remote Application',
        startsAt: new Date(now + 20 * day),
        registrationUrl: 'https://fellowship.example.org',
        isFeatured: false,
        isDemo: true,
      },
      {
        organizerCommunityId: agriComm.id,
        createdById: fatima.id,
        title: 'Precision Agritech & Geospatial Research Grant Call',
        eventType: 'Research Opportunity',
        category: 'Agritech & IoT',
        description:
          'Micro-grant supporting final-year undergraduate teams prototyping low-cost soil telemetry or satellite crop monitoring across Niger State.',
        venue: 'Center for Climate & Agritech Research',
        startsAt: new Date(now - 7 * day),
        registrationUrl: '',
        isFeatured: false,
        isDemo: true,
      },
    ])
    .returning();

  await db.insert(eventRsvps).values([
    { eventId: insertedEvents[0].id, userId: ibrahim.id, status: 'going', reminderEnabled: true },
    { eventId: insertedEvents[0].id, userId: emeka.id, status: 'going', reminderEnabled: true },
    { eventId: insertedEvents[0].id, userId: zainab.id, status: 'going', reminderEnabled: true },
    { eventId: insertedEvents[1].id, userId: amina.id, status: 'going', reminderEnabled: true },
    { eventId: insertedEvents[2].id, userId: fatima.id, status: 'interested', reminderEnabled: true },
  ]);

  await db.insert(auditLogs).values([
    {
      actorId: null,
      action: 'SEED_DEMONSTRATION_ECOSYSTEM',
      targetType: 'system',
      targetId: null,
      details: 'Initialized FUT Minna demonstration communities, projects, exchange threads, and events.',
    },
  ]);
}
