import { CareerDetailInfo } from '../types';

export const CAREER_CATALOG: Record<string, CareerDetailInfo> = {
  'AGI & Superintelligence': {
    id: 'agi-superintelligence',
    name: 'AGI & Superintelligence',
    category: 'Frontier AI & Superintelligence',
    isFrontier: true,
    recommendedStream: 'Science (PCM) + Computer Science',
    overview: 'Artificial General Intelligence (AGI) focuses on developing autonomous systems that outperform humans at most economically valuable work. Professionals design novel foundation architectures, multi-step reasoning systems, neural scaling laws, and mathematical safety alignment to ensure superintelligent systems remain beneficial to humanity.',
    courses: [
      { title: 'Deep Learning Specialization', platform: 'Coursera (DeepLearning.AI)', duration: '3 months', level: 'Intermediate' },
      { title: 'CS231n: Deep Learning for Computer Vision', platform: 'Stanford Online', duration: '10 weeks', level: 'Advanced' },
      { title: 'Reinforcement Learning Specialization', platform: 'Coursera (Univ of Alberta)', duration: '4 months', level: 'Advanced' },
      { title: 'AI Alignment & Safety Course', platform: 'BlueDot Impact / Alignment Research', duration: '8 weeks', level: 'Advanced' }
    ],
    exams: [
      { name: 'JEE Advanced', fullForm: 'Joint Entrance Examination Advanced', description: 'Mandatory for B.Tech in CSE / AI / Math & Computing at top Indian Institutes of Technology (IITs).' },
      { name: 'GATE (CS/DA)', fullForm: 'Graduate Aptitude Test in Engineering', description: 'Key gateway for M.Tech/MS/PhD in AI and Machine Learning at IISc, IITs, and top research labs.' },
      { name: 'ISI Admission Test', fullForm: 'Indian Statistical Institute Entrance', description: 'Elite mathematics and statistics programs (B.Stat / M.Stat / M.Tech CS) for foundational AI theory.' }
    ],
    institutions: [
      { name: 'Indian Institute of Science (IISc)', location: 'Bengaluru, India', type: 'India' },
      { name: 'IIT Madras (Robert Bosch Centre for Data Science & AI)', location: 'Chennai, India', type: 'India' },
      { name: 'IIT Bombay & IIT Delhi', location: 'Mumbai / Delhi, India', type: 'India' },
      { name: 'IIIT Hyderabad (Kohli Centre on Intelligent Systems)', location: 'Hyderabad, India', type: 'India' },
      { name: 'MIT & Stanford University', location: 'Cambridge / Palo Alto, USA', type: 'Global' },
      { name: 'Oxford & Cambridge (Future of Humanity Institute legacy groups)', location: 'UK', type: 'Global' }
    ],
    skills: ['PyTorch / JAX', 'Transformers & Attention Mechanisms', 'Reinforcement Learning (RLHF/RLAIF)', 'Distributed GPU Training (CUDA/NCCL)', 'Algorithmic Information Theory', 'Linear Algebra & High-Dimensional Probability'],
    marketOutlook: 'Exponential global demand (2026-2035). Strategic national priority across governments and Big Tech labs with unprecedented research funding and compensation.',
    salaryRange: '₹25 - 80+ LPA in India | $180k - $600k+ globally'
  },

  'Quantum Physics & Computing': {
    id: 'quantum-computing',
    name: 'Quantum Physics & Computing',
    category: 'Frontier AI & Superintelligence',
    isFrontier: true,
    recommendedStream: 'Science (PCM) / Engineering Physics / Mathematics',
    overview: 'Quantum Computing harnesses quantum mechanical phenomena like superposition and entanglement to solve intractable problems in cryptography, molecular simulation, and optimization. Quantum engineers and theorists develop qubit architectures (superconducting, trapped-ion, topological), error-correction protocols, and quantum algorithms.',
    courses: [
      { title: 'Quantum Information & Computation', platform: 'MIT OpenCourseWare', duration: '12 weeks', level: 'Advanced' },
      { title: 'Qiskit Developer Certification Prep', platform: 'IBM Quantum', duration: '6 weeks', level: 'Intermediate' },
      { title: 'Quantum Machine Learning', platform: 'edX (Univ of Toronto)', duration: '8 weeks', level: 'Advanced' }
    ],
    exams: [
      { name: 'JEE Advanced', fullForm: 'Joint Entrance Examination', description: 'Entry to B.Tech in Engineering Physics / Quantum Tech at IIT Madras, IIT Bombay, IIT Delhi.' },
      { name: 'IIT JAM / JEST', fullForm: 'Joint Admission test for Masters / Joint Entrance Screening Test', description: 'Premier entrance tests for integrated MSc-PhD in Physics and Quantum Info at IISc, TIFR, and RRI.' },
      { name: 'GATE Physics', fullForm: 'Graduate Aptitude Test in Engineering (Physics)', description: 'Admission to M.Tech in Quantum Technology and research assistantships at DRDO & ISRO.' }
    ],
    institutions: [
      { name: 'Indian Institute of Science (IISc)', location: 'Bengaluru, India', type: 'India' },
      { name: 'Tata Institute of Fundamental Research (TIFR)', location: 'Mumbai, India', type: 'India' },
      { name: 'Raman Research Institute (RRI)', location: 'Bengaluru, India', type: 'India' },
      { name: 'IIT Madras (Quantum Information Group)', location: 'Chennai, India', type: 'India' },
      { name: 'University of Waterloo (Institute for Quantum Computing)', location: 'Canada', type: 'Global' },
      { name: 'Caltech & TU Delft (QuTech)', location: 'USA / Netherlands', type: 'Global' }
    ],
    skills: ['Quantum Algorithms (Shor, Grover, VQE)', 'Qiskit / Cirq / PennyLane', 'Quantum Error Correction (Surface Codes)', 'Hamiltonian Mechanics & Hilbert Spaces', 'Cryogenic Electronics & Microwave Engineering'],
    marketOutlook: 'Core technology of India\'s National Quantum Mission (NQM). Surging industry investments from IBM, Google, Quantinuum, and defense aerospace sectors.',
    salaryRange: '₹20 - 65+ LPA in India | $150k - $400k+ globally'
  },

  'Robotics & Autonomous Systems': {
    id: 'robotics-autonomous',
    name: 'Robotics & Autonomous Systems',
    category: 'Frontier AI & Superintelligence',
    isFrontier: true,
    recommendedStream: 'Science (PCM) / Mechatronics / Electrical / Mechanical',
    overview: 'Combines artificial intelligence, control theory, mechatronics, and computer vision to design robots that can perceive, reason, and act in unstructured dynamic environments. Covers bipedal humanoids, surgical robots, autonomous warehousing, and space rovers.',
    courses: [
      { title: 'Modern Robotics: Mechanics, Planning, and Control', platform: 'Coursera (Northwestern)', duration: '4 months', level: 'Intermediate' },
      { title: 'ROS 2 Basics & Navigation', platform: 'ConstructSim / ROS.org', duration: '6 weeks', level: 'Intermediate' },
      { title: 'Control of Mobile Robots', platform: 'Georgia Tech / Coursera', duration: '8 weeks', level: 'Advanced' }
    ],
    exams: [
      { name: 'JEE Advanced', fullForm: 'Joint Entrance Examination', description: 'Admission to B.Tech in Mechatronics, Mechanical, Robotics, or Electrical Engineering at IITs.' },
      { name: 'GATE (ME / EE / CS)', fullForm: 'Graduate Aptitude Test in Engineering', description: 'Gateway for M.Tech in Robotics, Automation, and Artificial Intelligence.' }
    ],
    institutions: [
      { name: 'IIT Kanpur (Centre for Mechatronics)', location: 'Kanpur, India', type: 'India' },
      { name: 'IISc Bengaluru (Robotics Laboratory)', location: 'Bengaluru, India', type: 'India' },
      { name: 'IIT Kharagpur & IIT Delhi', location: 'India', type: 'India' },
      { name: 'Carnegie Mellon University (Robotics Institute)', location: 'Pittsburgh, USA', type: 'Global' },
      { name: 'ETH Zurich & EPFL', location: 'Switzerland', type: 'Global' }
    ],
    skills: ['Robot Operating System (ROS 2)', 'C++ & Python', 'SLAM & Sensor Fusion (LiDAR, Cameras)', 'Kinematics & Dynamic Motion Planning', 'Embedded Systems & Motor Actuators'],
    marketOutlook: 'Massive surge driven by humanoid robotics, drone logistics, smart manufacturing (Industry 5.0), and automated fulfillment centres.',
    salaryRange: '₹18 - 55+ LPA in India | $130k - $320k+ globally'
  },

  'Neuromorphic Computing & AI Chips': {
    id: 'neuromorphic-ai-chips',
    name: 'Neuromorphic Computing & AI Chips',
    category: 'Frontier AI & Superintelligence',
    isFrontier: true,
    recommendedStream: 'Science (PCM) / Microelectronics & VLSI',
    overview: 'Neuromorphic engineers build brain-inspired silicon that replicates biological neuronal spikes and synapses. Focuses on ultra-low-power edge computing, in-memory computing (memristors), and custom ASICs/FPGAs designed specifically for deep neural network execution.',
    courses: [
      { title: 'VLSI CAD: Logic to Silicon', platform: 'Coursera (UIUC)', duration: '8 weeks', level: 'Advanced' },
      { title: 'Spiking Neural Networks & Neuromorphic Hardware', platform: 'Telluride Workshop / edX', duration: '6 weeks', level: 'Advanced' },
      { title: 'FPGA Design for AI Accelerators', platform: 'Intel FPGA / Coursera', duration: '8 weeks', level: 'Intermediate' }
    ],
    exams: [
      { name: 'JEE Advanced', fullForm: 'Joint Entrance Examination', description: 'Entry to B.Tech in Electrical / Electronics Engineering (ECE/EE) at IITs.' },
      { name: 'GATE (EC / EE)', fullForm: 'Graduate Aptitude Test in Engineering', description: 'Premier test for M.Tech/MS in VLSI Design, Semiconductor Technology & Microelectronics.' }
    ],
    institutions: [
      { name: 'IISc Bengaluru (CeNSE - Centre for Nano Science and Engineering)', location: 'Bengaluru, India', type: 'India' },
      { name: 'IIT Bombay & IIT Madras (Microelectronics & VLSI Groups)', location: 'India', type: 'India' },
      { name: 'Semiconductor Complex Limited & C-DAC', location: 'India', type: 'India' },
      { name: 'UC Berkeley & Stanford', location: 'USA', type: 'Global' },
      { name: 'IMEC', location: 'Leuven, Belgium', type: 'Global' }
    ],
    skills: ['Verilog / SystemVerilog', 'Spiking Neural Networks (SNNs)', 'Synopsys & Cadence EDA Tools', 'Computer Architecture & RISC-V', 'In-Memory Compute & Memristor Dynamics'],
    marketOutlook: 'Propelled by India\'s $10B Semiconductor Mission and global race for energy-efficient edge AI silicon (NVIDIA, Intel Loihi, BrainChip).',
    salaryRange: '₹22 - 70+ LPA in India | $160k - $380k+ globally'
  },

  'Autonomous Mobility & Drone Systems': {
    id: 'autonomous-mobility-drones',
    name: 'Autonomous Mobility & Drone Systems',
    category: 'Frontier AI & Superintelligence',
    isFrontier: true,
    recommendedStream: 'Science (PCM) / Aerospace & Mechatronics',
    overview: 'Specializes in aerial and ground autonomous transport. Focuses on perception stacks, real-time edge processing, autonomous flight dynamics, obstacle avoidance, swarm intelligence, and uncrewed traffic management (UTM).',
    courses: [
      { title: 'Self-Driving Cars Specialization', platform: 'Coursera (Univ of Toronto)', duration: '4 months', level: 'Advanced' },
      { title: 'PX4 Autopilot & Drone Flight Stack', platform: 'Dronecode Foundation', duration: '6 weeks', level: 'Intermediate' },
      { title: 'Computer Vision for Autonomous Vehicles', platform: 'Udacity Nanodegree', duration: '3 months', level: 'Intermediate' }
    ],
    exams: [
      { name: 'JEE Advanced', fullForm: 'Joint Entrance Examination', description: 'B.Tech in Aerospace / Robotics / Electrical Engineering at top IITs.' },
      { name: 'GATE Aerospace / Mechanical / Electronics', fullForm: 'GATE', description: 'Gateway for advanced Masters and research in Flight Mechanics and Avionics.' }
    ],
    institutions: [
      { name: 'IIT Kanpur & IIT Madras', location: 'India', type: 'India' },
      { name: 'Indian Institute of Space Science and Technology (IIST)', location: 'Thiruvananthapuram, India', type: 'India' },
      { name: 'TU Delft & Cranfield University', location: 'Europe', type: 'Global' },
      { name: 'University of Michigan (Mcity Autonomous Lab)', location: 'USA', type: 'Global' }
    ],
    skills: ['PX4 / ArduPilot', 'Sensor Fusion (LiDAR, Radar, Cameras)', 'Path Planning (A*, RRT*)', 'C++ & ROS 2', 'UAV Aerodynamics & Flight Controllers'],
    marketOutlook: 'Rapidly expanding commercial drone logistics, defense surveillance, agricultural monitoring, and urban air mobility sectors.',
    salaryRange: '₹16 - 48+ LPA in India | $120k - $280k+ globally'
  },

  'Bio-Engineering & Longevity': {
    id: 'bio-longevity',
    name: 'Bio-Engineering & Longevity',
    category: 'Bio-Engineering & Longevity',
    isFrontier: true,
    recommendedStream: 'Science (PCMB) / Biotechnology & Biophysics',
    overview: 'At the intersection of molecular genetics, bioengineering, and data science, longevity researchers target the root biological mechanisms of aging. Work spans cellular rejuvenation, telomere biology, regenerative tissue engineering, senolytics, and biomarker analytics to expand human healthspan.',
    courses: [
      { title: 'Genetics and Society: A Course for Educators', platform: 'Coursera / AMNH', duration: '4 weeks', level: 'Beginner' },
      { title: 'Molecular Biology of the Cell', platform: 'MIT OpenCourseWare', duration: '12 weeks', level: 'Advanced' },
      { title: 'Regenerative Medicine & Stem Cell Biology', platform: 'Harvard Online', duration: '8 weeks', level: 'Intermediate' }
    ],
    exams: [
      { name: 'NEET UG / CUET UG', fullForm: 'National Eligibility Entrance Test / CUET', description: 'Undergraduate entry for MBBS, B.Sc Biotech, or Biomedical Science.' },
      { name: 'IIT JAM Biotechnology', fullForm: 'Joint Admission test for Masters (Biotech)', description: 'Admission to M.Sc. Biotechnology at IISc and IITs.' },
      { name: 'GATE Biotechnology (BT) / CSIR NET', fullForm: 'GATE / CSIR Life Sciences', description: 'Premier pathways for PhD research in molecular biogerontology and biotech.' }
    ],
    institutions: [
      { name: 'Indian Institute of Science (IISc)', location: 'Bengaluru, India', type: 'India' },
      { name: 'National Centre for Biological Sciences (NCBS)', location: 'Bengaluru, India', type: 'India' },
      { name: 'IIT Delhi (Kusuma School of Biological Sciences)', location: 'New Delhi, India', type: 'India' },
      { name: 'Harvard Medical School & Buck Institute for Research on Aging', location: 'USA', type: 'Global' }
    ],
    skills: ['CRISPR/Cas9 Gene Editing', 'Stem Cell Culture & Organoid Generation', 'Next-Generation Sequencing (NGS)', 'Proteomics & Epigenetic Clocks', 'Bioinformatics (R/Bioconductor)'],
    marketOutlook: 'Multi-billion dollar frontier biotechnology boom with venture funds, sovereign initiatives, and pharma longevity institutes expanding.',
    salaryRange: '₹15 - 50+ LPA in India | $140k - $350k+ globally'
  },

  'Neuroscience & Brain-Computer Interface': {
    id: 'neuroscience-bci',
    name: 'Neuroscience & Brain-Computer Interface',
    category: 'Bio-Engineering & Longevity',
    isFrontier: true,
    recommendedStream: 'Science (PCMB) / Cognitive Science & Biomedical Engineering',
    overview: 'BCI specialists build bidirectional communication pathways between neural tissue and external computational systems. Focuses on electrophysiology, neural decoding algorithms, intracranial and non-invasive sensors, and cognitive neural prostheses (Neuralink, Synchron-style systems).',
    courses: [
      { title: 'Computational Neuroscience', platform: 'Coursera (Univ of Washington)', duration: '8 weeks', level: 'Advanced' },
      { title: 'Neural Signal Processing and EEG Analysis', platform: 'edX / EPFL', duration: '10 weeks', level: 'Intermediate' },
      { title: 'Neuroengineering Foundations', platform: 'MIT OCW', duration: '12 weeks', level: 'Advanced' }
    ],
    exams: [
      { name: 'CogJET', fullForm: 'Cognitive Science Joint Entrance Test', description: 'Premier national exam for M.Sc/PhD in Cognitive Science at IIT Gandhinagar, CBCS, and IIIT Hyderabad.' },
      { name: 'GATE (Biomedical / EC / CS)', fullForm: 'Graduate Aptitude Test in Engineering', description: 'Entrance to Masters and research programs in Neuroengineering.' }
    ],
    institutions: [
      { name: 'NIMHANS (National Institute of Mental Health and Neurosciences)', location: 'Bengaluru, India', type: 'India' },
      { name: 'Centre for Brain Research (IISc)', location: 'Bengaluru, India', type: 'India' },
      { name: 'IIT Gandhinagar (Centre for Cognitive & Brain Sciences)', location: 'Gandhinagar, India', type: 'India' },
      { name: 'Stanford University (Wu Tsai Neurosciences Institute)', location: 'USA', type: 'Global' }
    ],
    skills: ['Electrophysiological Signal Processing (EEG, LFP)', 'Python (MNE-Python, SciPy)', 'Machine Learning for Spike Sorting & Neural Decoding', 'Microelectrode Array Fabrication', 'Cognitive Psychophysics'],
    marketOutlook: 'Revolutionary growth in neurological rehabilitation, restorative medicine, and spatial sensory computation.',
    salaryRange: '₹18 - 55+ LPA in India | $150k - $360k+ globally'
  },

  'Synthetic Biology & Genomics': {
    id: 'synthetic-biology-genomics',
    name: 'Synthetic Biology & Genomics',
    category: 'Bio-Engineering & Longevity',
    isFrontier: true,
    recommendedStream: 'Science (PCMB) / Genetics & Biochemistry',
    overview: 'Re-engineers biological components to create organism systems with novel capabilities. Applications span engineered microbes for carbon capture, synthetic gene circuits, programmable metabolic pathways, and DNA storage systems.',
    courses: [
      { title: 'Principles of Synthetic Biology', platform: 'edX (MITx)', duration: '10 weeks', level: 'Advanced' },
      { title: 'Genomics: Decoding the Universal Code', platform: 'Coursera (Johns Hopkins)', duration: '6 weeks', level: 'Intermediate' }
    ],
    exams: [
      { name: 'IIT JAM Biotechnology', fullForm: 'JAM Biotech', description: 'Admission to M.Sc. Biotechnology at IITs.' },
      { name: 'GAT-B', fullForm: 'Graduate Aptitude Test - Biotechnology', description: 'DBT-supported postgraduate programs across 60+ Indian universities.' },
      { name: 'CSIR-UGC NET (Life Sciences)', fullForm: 'National Eligibility Test', description: 'JRF scholarship and PhD admission in premier biology research institutions.' }
    ],
    institutions: [
      { name: 'NCBS & inStem', location: 'Bengaluru, India', type: 'India' },
      { name: 'CSIR - Institute of Genomics and Integrative Biology (IGIB)', location: 'New Delhi, India', type: 'India' },
      { name: 'IIT Kharagpur (Dept of Biotechnology)', location: 'Kharagpur, India', type: 'India' },
      { name: 'Wyss Institute (Harvard) & SynBioBeta community', location: 'USA', type: 'Global' }
    ],
    skills: ['Gibson Assembly & Golden Gate Cloning', 'Metabolic Flux Analysis', 'Benchling & In Silico Genetic Design', 'Bioreactor Fermentation & Scale-up', 'CRISPR Target Design'],
    marketOutlook: 'Crucial for sustainable biomaterials, food tech (precision fermentation), and climate biotechnology.',
    salaryRange: '₹14 - 45+ LPA in India | $120k - $290k+ globally'
  },

  'Nanomedicine & Targeted Therapeutics': {
    id: 'nanomedicine-targeted',
    name: 'Nanomedicine & Targeted Therapeutics',
    category: 'Bio-Engineering & Longevity',
    isFrontier: true,
    recommendedStream: 'Science (PCB / PCMB) / Chemistry & Pharmacy',
    overview: 'Designs nanoscale drug delivery carriers (lipid nanoparticles, polymeric micelles, carbon nanotubes) that navigate human physiology to deliver oncological and gene therapies directly to diseased cells with zero collateral toxicity.',
    courses: [
      { title: 'Nanotechnology and Nanosensors', platform: 'Coursera (Technion)', duration: '7 weeks', level: 'Intermediate' },
      { title: 'Drug Delivery Systems & Nanomedicine', platform: 'edX / Univ of Maryland', duration: '8 weeks', level: 'Intermediate' }
    ],
    exams: [
      { name: 'GPAT', fullForm: 'Graduate Pharmacy Aptitude Test', description: 'Premier exam for M.Pharm / MS (Pharm) at NIPER institutions.' },
      { name: 'IIT JAM (Chemistry/Biotech)', fullForm: 'JAM', description: 'Entry to M.Sc programs at IITs.' },
      { name: 'GATE Life Sciences / Chemistry', fullForm: 'GATE', description: 'Admission to M.Tech in Nanotechnology / Biomaterials.' }
    ],
    institutions: [
      { name: 'NIPER (National Institute of Pharmaceutical Education and Research)', location: 'Mohali / Hyderabad, India', type: 'India' },
      { name: 'IISc CeNSE', location: 'Bengaluru, India', type: 'India' },
      { name: 'IIT Bombay & AIIMS New Delhi', location: 'India', type: 'India' },
      { name: 'ETH Zurich & Johns Hopkins Medicine', location: 'Europe / USA', type: 'Global' }
    ],
    skills: ['Lipid Nanoparticle (LNP) Formulation', 'Dynamic Light Scattering (DLS) & Zeta Potential', 'Pharmacokinetics & Bioavailability Assays', 'Polymer Synthesis & Bioconjugation'],
    marketOutlook: 'Accelerated by the success of mRNA therapeutics and high precision cancer therapies.',
    salaryRange: '₹14 - 42+ LPA in India | $115k - $270k+ globally'
  },

  'Bionic Systems & Neural Prosthetics': {
    id: 'bionic-systems',
    name: 'Bionic Systems & Neural Prosthetics',
    category: 'Bio-Engineering & Longevity',
    isFrontier: true,
    recommendedStream: 'Science (PCM / PCMB) / Biomedical Engineering',
    overview: 'Engineers motorized, neural-integrated prosthetic limbs, artificial sensory organs (retinal and cochlear bionics), and biomechatronic exoskeletons for mobility restoration.',
    courses: [
      { title: 'Biomechatronics', platform: 'MIT OCW', duration: '12 weeks', level: 'Advanced' },
      { title: 'Bioelectricity: A Quantitative Approach', platform: 'edX (Duke)', duration: '8 weeks', level: 'Intermediate' }
    ],
    exams: [
      { name: 'JEE Advanced', fullForm: 'Joint Entrance Examination', description: 'B.Tech in Biomedical Engineering / Mechanical Engg at IITs.' },
      { name: 'GATE Biomedical Engineering (BM)', fullForm: 'GATE BM', description: 'M.Tech / PhD admissions in Assistive Tech and Biomechatronics.' }
    ],
    institutions: [
      { name: 'IIT Madras (Biomedical Engineering & TTK Rehabilitation Lab)', location: 'Chennai, India', type: 'India' },
      { name: 'IIT Delhi (Centre for Biomedical Engineering)', location: 'New Delhi, India', type: 'India' },
      { name: 'Northwestern University & Shirley Ryan AbilityLab', location: 'Chicago, USA', type: 'Global' }
    ],
    skills: ['Surface & Intramuscular EMG Decoding', '3D Bioprinting & Biomaterials', 'Motor Control Hardware & Microcontrollers', 'Finite Element Biomechanical Modeling'],
    marketOutlook: 'Growing assistive device industry and defense rehabilitation integration.',
    salaryRange: '₹15 - 45+ LPA in India | $120k - $280k+ globally'
  },

  'Fusion Energy & Space Tech': {
    id: 'fusion-space-tech',
    name: 'Fusion Energy & Space Tech',
    category: 'Space Tech, Fusion & Nanotech',
    isFrontier: true,
    recommendedStream: 'Science (PCM) / Nuclear Physics / Aerospace',
    overview: 'Addresses the twin frontiers of clean abundance and interplanetary civilization: magnetic confinement tokamak fusion (replicating stellar energy) and advanced plasma/ion space propulsion systems.',
    courses: [
      { title: 'Introduction to Plasma Physics', platform: 'MIT OCW', duration: '12 weeks', level: 'Advanced' },
      { title: 'Nuclear Fusion: The Power of Stars', platform: 'edX (EPFL)', duration: '10 weeks', level: 'Intermediate' }
    ],
    exams: [
      { name: 'BARC OCES / DGFS', fullForm: 'Bhabha Atomic Research Centre Scientific Officer Examination', description: 'Elite scientific officer career in nuclear physics and reactor engineering.' },
      { name: 'JEE Advanced / GATE Physics', fullForm: 'JEE / GATE', description: 'Engineering Physics & Nuclear Science programs at IITs.' }
    ],
    institutions: [
      { name: 'Institute for Plasma Research (IPR)', location: 'Gandhinagar, India', type: 'India' },
      { name: 'BARC (Bhabha Atomic Research Centre)', location: 'Mumbai, India', type: 'India' },
      { name: 'Princeton Plasma Physics Laboratory (PPPL)', location: 'Princeton, USA', type: 'Global' },
      { name: 'ITER (International Thermonuclear Experimental Reactor)', location: 'Cadarache, France', type: 'Global' }
    ],
    skills: ['Magnetohydrodynamics (MHD)', 'High-Vacuum & Cryogenic Systems', 'Tokamak Magnetic Field Coils', 'Computational Plasma Modeling', 'Materials Under Extreme Radiation'],
    marketOutlook: 'Historic pivot from academic research to private capital (Commonwealth Fusion, Helion) and global space agencies.',
    salaryRange: '₹18 - 60+ LPA in India | $140k - $340k+ globally'
  },

  'Material Science & Nanotech': {
    id: 'material-science-nanotech',
    name: 'Material Science & Nanotech',
    category: 'Space Tech, Fusion & Nanotech',
    isFrontier: true,
    recommendedStream: 'Science (PCM) / Materials Science & Metallurgy',
    overview: 'Discovers and synthesizes advanced materials with exotic properties: 2D graphene, room-temperature superconductors, aerogels, self-healing polymers, and radiation-shielding alloys for aerospace and semiconductors.',
    courses: [
      { title: 'Materials Science: 10 Things Every Engineer Should Know', platform: 'Coursera (UC Davis)', duration: '5 weeks', level: 'Beginner' },
      { title: 'Solid State Chemistry & Materials Design', platform: 'MIT OCW', duration: '12 weeks', level: 'Advanced' }
    ],
    exams: [
      { name: 'JEE Advanced', fullForm: 'JEE Advanced', description: 'B.Tech in Materials Science & Metallurgical Engineering at IIT Bombay, IIT Madras, IIT Kanpur.' },
      { name: 'GATE (MT / PH / CY)', fullForm: 'GATE Metallurgical & Materials', description: 'Admission to premier MS/PhD materials labs.' }
    ],
    institutions: [
      { name: 'IISc Bengaluru (Dept of Materials Engineering)', location: 'Bengaluru, India', type: 'India' },
      { name: 'IIT Bombay & IIT Kharagpur', location: 'India', type: 'India' },
      { name: 'Northwestern University & University of Cambridge', location: 'USA / UK', type: 'Global' }
    ],
    skills: ['Density Functional Theory (DFT / VASP)', 'X-Ray Diffraction (XRD) & Electron Microscopy (TEM/SEM)', 'Thin-Film Deposition & Lithography', 'Mechanical Stress Analysis'],
    marketOutlook: 'Underpins hardware progress in EVs, solar cells, microprocessors, and aviation.',
    salaryRange: '₹16 - 50+ LPA in India | $125k - $300k+ globally'
  },

  'Commercial Spaceflight & Orbital Mechanics': {
    id: 'spaceflight-orbital-mechanics',
    name: 'Commercial Spaceflight & Orbital Mechanics',
    category: 'Space Tech, Fusion & Nanotech',
    isFrontier: true,
    recommendedStream: 'Science (PCM) / Aerospace Engineering',
    overview: 'Focuses on reusable rocket vehicle design, orbital trajectory optimization, satellite mega-constellations, interplanetary trajectory mechanics, and deep space telemetry.',
    courses: [
      { title: 'Spacecraft Dynamics and Control', platform: 'Coursera (Univ of Colorado)', duration: '4 months', level: 'Advanced' },
      { title: 'Orbital Mechanics for Space Flight', platform: 'edX / MITx', duration: '10 weeks', level: 'Advanced' }
    ],
    exams: [
      { name: 'JEE Advanced', fullForm: 'Joint Entrance Examination', description: 'Admission to B.Tech Aerospace Engineering at IITs.' },
      { name: 'IIST Admission', fullForm: 'Indian Institute of Space Science and Technology Entrance', description: 'Direct career track to ISRO and national space centers.' }
    ],
    institutions: [
      { name: 'Indian Institute of Space Science and Technology (IIST)', location: 'Thiruvananthapuram, India', type: 'India' },
      { name: 'IIT Bombay, IIT Madras & IIT Kanpur Aerospace Labs', location: 'India', type: 'India' },
      { name: 'Purdue University & Georgia Tech', location: 'USA', type: 'Global' }
    ],
    skills: ['Orbital Astrodynamics & GMAT', 'Rocket Propulsion Thermochemistry', 'Attitude Determination and Control Systems (ADCS)', 'MATLAB/Simulink', 'Telemetry, Tracking & Command (TT&C)'],
    marketOutlook: 'The NewSpace revolution (Skyroot, Agnikul, Pixxel, SpaceX) is creating exponential commercial opportunities.',
    salaryRange: '₹16 - 55+ LPA in India | $130k - $310k+ globally'
  },

  'CleanTech, Hydrogen & Next-Gen Energy': {
    id: 'cleantech-energy',
    name: 'CleanTech, Hydrogen & Next-Gen Energy',
    category: 'Space Tech, Fusion & Nanotech',
    isFrontier: true,
    recommendedStream: 'Science (PCM) / Chemical & Energy Engineering',
    overview: 'Architects renewable energy transitions: solid-state battery chemistries, green hydrogen water electrolysis, gigawatt-scale grid battery management, and direct air carbon capture (DAC).',
    courses: [
      { title: 'Renewable Energy and Green Building Specialization', platform: 'Coursera (Duke)', duration: '3 months', level: 'Intermediate' },
      { title: 'Hydrogen Economy and Fuel Cells', platform: 'edX (DelftX)', duration: '7 weeks', level: 'Intermediate' }
    ],
    exams: [
      { name: 'JEE Advanced', fullForm: 'Joint Entrance Examination', description: 'B.Tech in Chemical, Energy Engineering, or Mechanical at IITs.' },
      { name: 'GATE (CH / EE / ME)', fullForm: 'GATE', description: 'M.Tech in Energy Systems and Sustainable Technologies.' }
    ],
    institutions: [
      { name: 'IIT Delhi (School of Energy Science & Engineering)', location: 'New Delhi, India', type: 'India' },
      { name: 'IIT Bombay (Energy Science & Engineering)', location: 'Mumbai, India', type: 'India' },
      { name: 'National Renewable Energy Laboratory (NREL) partners', location: 'USA', type: 'Global' }
    ],
    skills: ['Electrochemical Impedance Spectroscopy', 'Battery Management Systems (BMS)', 'Fuel Cell / Electrolyzer Engineering', 'Aspen Plus Process Modeling'],
    marketOutlook: 'India\'s National Green Hydrogen Mission and global net-zero targets require massive technical leadership.',
    salaryRange: '₹15 - 45+ LPA in India | $120k - $280k+ globally'
  },

  'Quantum Cryptography & Defense Systems': {
    id: 'quantum-cryptography-defense',
    name: 'Quantum Cryptography & Defense Systems',
    category: 'Space Tech, Fusion & Nanotech',
    isFrontier: true,
    recommendedStream: 'Science (PCM) / Mathematics & Computer Science',
    overview: 'Protects mission-critical national security, financial networks, and communications against quantum decryption. Specializes in Quantum Key Distribution (QKD), post-quantum lattice cryptography, and tamper-proof quantum protocols.',
    courses: [
      { title: 'Cryptography I & II', platform: 'Coursera (Stanford - Dan Boneh)', duration: '12 weeks', level: 'Advanced' },
      { title: 'Post-Quantum Cryptography & Security', platform: 'edX / DelftX', duration: '6 weeks', level: 'Advanced' }
    ],
    exams: [
      { name: 'JEE Advanced / ISI Entrance', fullForm: 'JEE / ISI', description: 'B.Tech / B.Math in Mathematics & Computing.' },
      { name: 'DRDO SET / GATE CS', fullForm: 'DRDO Scientist Entry Test', description: 'Recruitment for defense research scientists in cybersecurity and crypto.' }
    ],
    institutions: [
      { name: 'DRDO (Scientific Analysis Group - SAG)', location: 'Delhi, India', type: 'India' },
      { name: 'IIT Delhi & IIT Madras (Quantum Info Tech Labs)', location: 'India', type: 'India' },
      { name: 'University of Waterloo (Centre for Applied Cryptographic Research)', location: 'Canada', type: 'Global' }
    ],
    skills: ['Lattice-Based Post-Quantum Cryptography', 'QKD Protocols (BB84, E91)', 'Hardware Security Modules (HSM)', 'OpenQuantumSafe & C/Rust Security'],
    marketOutlook: 'Global imperative as NIST finalizes post-quantum encryption standards before quantum supercomputers emerge.',
    salaryRange: '₹20 - 65+ LPA in India | $160k - $360k+ globally'
  },

  'Software Engineer': {
    id: 'software-engineer',
    name: 'Software Engineer',
    category: 'Tech & Engineering',
    recommendedStream: 'Science (PCM) + Computer Science',
    overview: 'Builds scalable computer software, cloud architectures, real-time distributed platforms, and web services that power digital society and business.',
    courses: [
      { title: 'Full Stack Web Development Specialization', platform: 'Coursera', duration: '4 months', level: 'Intermediate' },
      { title: 'Distributed Systems & Cloud Computing', platform: 'Coursera / edX', duration: '3 months', level: 'Advanced' }
    ],
    exams: [
      { name: 'JEE Main & Advanced', fullForm: 'Joint Entrance Examination', description: 'Entry to premier B.Tech CSE programs at IITs, NITs, and IIITs.' },
      { name: 'BITSAT / VITEEE', fullForm: 'Private University Entrance', description: 'Admission to BITS Pilani and top private engineering colleges.' }
    ],
    institutions: [
      { name: 'IITs (Bombay, Delhi, Madras, Kanpur)', location: 'India', type: 'India' },
      { name: 'IIIT Hyderabad & BITS Pilani', location: 'India', type: 'India' },
      { name: 'MIT, Stanford & Carnegie Mellon', location: 'USA', type: 'Global' }
    ],
    skills: ['Data Structures & Algorithms', 'System Design (Microservices, Kafka)', 'TypeScript / Go / Rust / Python', 'Cloud Platforms (AWS/GCP/Azure)', 'CI/CD & DevOps'],
    marketOutlook: 'Core economic driver worldwide with continuous demand for engineering excellence and AI-integrated applications.',
    salaryRange: '₹12 - 45+ LPA in India | $110k - $250k+ globally'
  },

  'Data Scientist & AI Architect': {
    id: 'data-scientist-ai',
    name: 'Data Scientist & AI Architect',
    category: 'Tech & Engineering',
    recommendedStream: 'Science (PCM) / Statistics / Economics',
    overview: 'Transforms complex raw datasets into actionable predictive intelligence, builds machine learning pipelines, and integrates enterprise foundation models.',
    courses: [
      { title: 'IBM Data Science Professional Certificate', platform: 'Coursera', duration: '5 months', level: 'Beginner-Intermediate' },
      { title: 'Machine Learning Specialization', platform: 'Coursera (Andrew Ng)', duration: '3 months', level: 'Intermediate' }
    ],
    exams: [
      { name: 'JEE Advanced / ISI Entrance', fullForm: 'JEE / ISI', description: 'Data Science, Statistics, and AI degrees at IITs and ISI.' },
      { name: 'GATE Data Science & AI (DA)', fullForm: 'GATE DA', description: 'M.Tech / MS in AI and Data Science.' }
    ],
    institutions: [
      { name: 'Indian Statistical Institute (ISI)', location: 'Kolkata / Delhi / Bengaluru, India', type: 'India' },
      { name: 'IIT Madras & IIT Hyderabad', location: 'India', type: 'India' },
      { name: 'UC Berkeley & Stanford', location: 'USA', type: 'Global' }
    ],
    skills: ['Statistical Modeling & Hypothesis Testing', 'Python / SQL / Spark', 'Scikit-Learn, PyTorch, XGBoost', 'Data Warehousing & MLOps', 'LLM Prompt Engineering & RAG'],
    marketOutlook: 'High sustained demand as every enterprise adopts algorithmic optimization and machine intelligence.',
    salaryRange: '₹14 - 50+ LPA in India | $120k - $280k+ globally'
  },

  'Surgeon & Precision Oncology': {
    id: 'surgeon-precision-oncology',
    name: 'Surgeon & Precision Oncology',
    category: 'Healthcare & Medicine',
    recommendedStream: 'Science (PCB) - Physics, Chemistry, Biology',
    overview: 'Diagnoses and treats complex human cancers using robotic surgery (da Vinci systems), genomic tumor sequencing, and customized immunotherapy protocols.',
    courses: [
      { title: 'Introduction to Genomic Technologies', platform: 'Coursera (Johns Hopkins)', duration: '4 weeks', level: 'Intermediate' },
      { title: 'Understanding Cancer Metastasis', platform: 'Coursera', duration: '6 weeks', level: 'Intermediate' }
    ],
    exams: [
      { name: 'NEET UG', fullForm: 'National Eligibility cum Entrance Test (UG)', description: 'Mandatory for admission to MBBS across all medical colleges in India.' },
      { name: 'NEET PG & NEET SS', fullForm: 'NEET Postgraduate & Super Specialty', description: 'Required for MS in General Surgery and M.Ch in Surgical Oncology.' }
    ],
    institutions: [
      { name: 'All India Institute of Medical Sciences (AIIMS)', location: 'New Delhi, India', type: 'India' },
      { name: 'Tata Memorial Hospital (TMC)', location: 'Mumbai, India', type: 'India' },
      { name: 'Christian Medical College (CMC)', location: 'Vellore, India', type: 'India' },
      { name: 'Memorial Sloan Kettering & MD Anderson', location: 'USA', type: 'Global' }
    ],
    skills: ['Surgical Anatomy & Laparoscopic Techniques', 'Next-Gen Tumor Biomarker Interpretation', 'Patient Diagnostics & Emergency Care', 'Robotic Surgical Teleoperation'],
    marketOutlook: 'Crucial healthcare specialization with enduring prestige, global mobility, and immense social impact.',
    salaryRange: '₹20 - 75+ LPA in India | $300k - $700k+ globally'
  },

  'Theoretical Astrophysicist': {
    id: 'theoretical-astrophysicist',
    name: 'Theoretical Astrophysicist',
    category: 'Pure Sciences',
    recommendedStream: 'Science (PCM) - Physics, Chemistry, Math',
    overview: 'Investigates the laws governing the universe: gravitational waves, black hole thermodynamics, cosmic microwave background, and dark matter using general relativity and supercomputer simulations.',
    courses: [
      { title: 'Astrophysics: The Violent Universe', platform: 'edX (ANU)', duration: '6 weeks', level: 'Intermediate' },
      { title: 'General Relativity and Cosmology', platform: 'MIT OCW', duration: '12 weeks', level: 'Advanced' }
    ],
    exams: [
      { name: 'IIT JAM Physics / JEST', fullForm: 'Joint Entrance Screening Test', description: 'Primary gateway to PhD and integrated MSc-PhD in astrophysics in India.' },
      { name: 'TIFR Graduate School Admissions (GS)', fullForm: 'TIFR GS', description: 'Entrance for research scholars at TIFR and NCRA.' }
    ],
    institutions: [
      { name: 'Inter-University Centre for Astronomy and Astrophysics (IUCAA)', location: 'Pune, India', type: 'India' },
      { name: 'Tata Institute of Fundamental Research (TIFR)', location: 'Mumbai, India', type: 'India' },
      { name: 'Indian Institute of Astrophysics (IIA)', location: 'Bengaluru, India', type: 'India' },
      { name: 'Princeton University & Cambridge Institute of Astronomy', location: 'USA / UK', type: 'Global' }
    ],
    skills: ['Tensor Calculus & General Relativity', 'Hydrodynamic & N-Body Simulations', 'Python / C++ Scientific Computing', 'Radio & Optical Observational Analysis'],
    marketOutlook: 'Elite academic, observatory, and space telescope (James Webb, LIGO-India) research positions.',
    salaryRange: '₹10 - 35+ LPA in India (Academic/Fellowships) | $90k - $220k+ globally'
  },

  'DeepTech Venture Capitalist': {
    id: 'deeptech-vc',
    name: 'DeepTech Venture Capitalist',
    category: 'Business & Finance',
    recommendedStream: 'Commerce / Engineering (PCM) + MBA / Economics',
    overview: 'Evaluates and finances groundbreaking technical startups in AI, quantum, biotech, space, and robotics. Conducts techno-economic diligence, assists founders, and manages fund allocations.',
    courses: [
      { title: 'Venture Capital and Finance of Innovation', platform: 'Coursera (Columbia)', duration: '6 weeks', level: 'Intermediate' },
      { title: 'Valuation & Corporate Finance', platform: 'NYU Stern / edX', duration: '8 weeks', level: 'Intermediate' }
    ],
    exams: [
      { name: 'CAT', fullForm: 'Common Admission Test', description: 'Admission to prestigious IIMs (Ahmedabad, Bangalore, Calcutta).' },
      { name: 'GMAT', fullForm: 'Graduate Management Admission Council', description: 'Global MBA programs (Stanford GSB, Harvard Business School, INSEAD).' }
    ],
    institutions: [
      { name: 'IIM Ahmedabad, IIM Bangalore & IIM Calcutta', location: 'India', type: 'India' },
      { name: 'Indian School of Business (ISB)', location: 'Hyderabad / Mohali, India', type: 'India' },
      { name: 'Stanford Graduate School of Business', location: 'USA', type: 'Global' }
    ],
    skills: ['Techno-Commercial Due Diligence', 'Financial Modeling & Cap Tables', 'Market Sizing (TAM/SAM/SOM)', 'Contract Negotiation & Term Sheets'],
    marketOutlook: 'Rapidly expanding sovereign and private venture asset class in India and worldwide.',
    salaryRange: '₹25 - 90+ LPA + Carry in India | $200k - $700k+ globally'
  },

  'Quantitative Analyst (Quant)': {
    id: 'quantitative-analyst',
    name: 'Quantitative Analyst (Quant)',
    category: 'Business & Finance',
    recommendedStream: 'Science (PCM) / Mathematics & Statistics',
    overview: 'Develops mathematical models, statistical arbitrage strategies, and algorithmic trading systems for hedge funds, prop trading firms, and investment banks.',
    courses: [
      { title: 'Financial Engineering and Risk Management', platform: 'Coursera (Columbia)', duration: '4 months', level: 'Advanced' },
      { title: 'Stochastic Processes for Finance', platform: 'MIT OCW', duration: '10 weeks', level: 'Advanced' }
    ],
    exams: [
      { name: 'JEE Advanced', fullForm: 'JEE Advanced', description: 'B.Tech in Computer Science / Mathematics & Computing at top IITs.' },
      { name: 'ISI Entrance (B.Math / M.Stat)', fullForm: 'Indian Statistical Institute', description: 'Premier recruiting ground for world-class high-frequency trading firms.' }
    ],
    institutions: [
      { name: 'IIT Bombay, IIT Delhi, IIT Kanpur', location: 'India', type: 'India' },
      { name: 'Indian Statistical Institute (ISI)', location: 'Kolkata / Delhi, India', type: 'India' },
      { name: 'Princeton University & NYU Courant', location: 'USA', type: 'Global' }
    ],
    skills: ['Stochastic Calculus & Probability Theory', 'High-Frequency Trading Architecture (C++)', 'Time-Series Analysis & Machine Learning', 'Backtesting & Risk Modeling'],
    marketOutlook: 'Among the highest-compensated career paths globally for top mathematical and computational minds.',
    salaryRange: '₹40 - 150+ LPA in India | $250k - $800k+ globally'
  },

  'AI Ethics & Cyber Law Specialist': {
    id: 'ai-ethics-cyber-law',
    name: 'AI Ethics & Cyber Law Specialist',
    category: 'Law & Governance',
    recommendedStream: 'Humanities / Law / Interdisciplinary (CS + Law)',
    overview: 'Drafts international treaties, corporate AI governance frameworks, data privacy compliance, and algorithmic bias audits for artificial intelligence and cross-border digital technologies.',
    courses: [
      { title: 'Privacy and Data Protection Law', platform: 'Coursera (Univ of Pennsylvania)', duration: '5 weeks', level: 'Intermediate' },
      { title: 'AI Ethics and Governance', platform: 'edX (Linux Foundation)', duration: '6 weeks', level: 'Intermediate' }
    ],
    exams: [
      { name: 'CLAT', fullForm: 'Common Law Admission Test', description: 'National Law Universities (NLUs) 5-year Integrated B.A. LL.B / B.Sc. LL.B programs.' },
      { name: 'AILET', fullForm: 'All India Law Entrance Test', description: 'Admission to National Law University (NLU) Delhi.' }
    ],
    institutions: [
      { name: 'National Law School of India University (NLSIU)', location: 'Bengaluru, India', type: 'India' },
      { name: 'NALSAR University of Law', location: 'Hyderabad, India', type: 'India' },
      { name: 'Harvard Law School & Oxford Faculty of Law', location: 'USA / UK', type: 'Global' }
    ],
    skills: ['Digital Personal Data Protection (DPDP) Act', 'EU AI Act & Compliance', 'Algorithmic Auditing & Bias Mitigation', 'Intellectual Property for Synthetic Media'],
    marketOutlook: 'Essential regulatory domain required by tech conglomerates, multinational corporations, and international courts.',
    salaryRange: '₹14 - 45+ LPA in India | $130k - $290k+ globally'
  },

  'Generative AI & XR Spatial Designer': {
    id: 'genai-xr-designer',
    name: 'Generative AI & XR Spatial Designer',
    category: 'Design & Creative Arts',
    recommendedStream: 'Design / Computer Science (UCEED / NID / B.Des)',
    overview: 'Designs spatial interfaces, immersive mixed-reality experiences (Apple Vision Pro, Meta Quest), and generative AI workflow tools that redefine digital-physical interaction.',
    courses: [
      { title: 'Virtual Reality Specialization', platform: 'Coursera (Univ of London)', duration: '6 months', level: 'Intermediate' },
      { title: 'Human-Computer Interaction (HCI)', platform: 'Coursera (UC San Diego)', duration: '3 months', level: 'Intermediate' }
    ],
    exams: [
      { name: 'UCEED / CEED', fullForm: 'Undergraduate / Common Entrance Examination for Design', description: 'Admission to B.Des and M.Des at IIT Bombay (IDC), IIT Delhi, IIT Guwahati.' },
      { name: 'NID DAT', fullForm: 'National Institute of Design Design Aptitude Test', description: 'India\'s premier design institute for Interaction and Spatial Design.' }
    ],
    institutions: [
      { name: 'Industrial Design Centre (IDC - IIT Bombay)', location: 'Mumbai, India', type: 'India' },
      { name: 'National Institute of Design (NID)', location: 'Ahmedabad, India', type: 'India' },
      { name: 'MIT Media Lab & Royal College of Art (RCA)', location: 'USA / UK', type: 'Global' }
    ],
    skills: ['Unity / Unreal Engine & OpenXR', 'Spatial UI/UX Principles', 'Figma & 3D Prototyping (Blender/Spline)', 'Human-Centered Generative AI Workflows'],
    marketOutlook: 'Rising adoption of spatial computing hardware, enterprise simulation, and consumer immersive experiences.',
    salaryRange: '₹14 - 48+ LPA in India | $120k - $270k+ globally'
  },

  'AI Workflow Specialist': {
    id: 'ai-workflow-specialist',
    name: 'AI Workflow Specialist',
    category: 'Frontier AI & Superintelligence',
    isFrontier: true,
    recommendedStream: 'Any Stream + Digital Literacy / CS / Commerce / Operations',
    overview: 'Maps real business processes, designs reliable AI-assisted automations, and verifies that generated outputs are useful, accurate, and safe. Bridges everyday team operations with APIs, prompt engineering, and no-code/low-code orchestration tools.',
    courses: [
      { title: 'AI For Everyone', platform: 'Coursera (DeepLearning.AI)', duration: '4 weeks', level: 'Beginner' },
      { title: 'Prompt Engineering & AI Workflows', platform: 'DeepLearning.AI Short Courses', duration: '3 weeks', level: 'Beginner' },
      { title: 'Pune Realty Detective (Interactive ML Lab)', platform: 'SERVE Margdarshak', duration: '40 mins', level: 'Beginner' },
      { title: 'Workflow Automation with Python & APIs', platform: 'freeCodeCamp / Coursera', duration: '6 weeks', level: 'Intermediate' }
    ],
    exams: [
      { name: 'CUET (UG/PG)', fullForm: 'Common University Entrance Test', description: 'Entry to interdisciplinary undergraduate and postgraduate programs in Business, CS, and Data Applications.' },
      { name: 'GATE (CS / DA)', fullForm: 'Graduate Aptitude Test in Engineering', description: 'Optional postgraduate pathway for advanced AI engineering and enterprise automation roles.' }
    ],
    institutions: [
      { name: 'IIT Madras (BS in Data Science & Applications)', location: 'Chennai / Online, India', type: 'India' },
      { name: 'IIMs (Business Analytics & Digital Operations)', location: 'India', type: 'India' },
      { name: 'BITS Pilani (Work Integrated Learning Programs)', location: 'Pilani / Online, India', type: 'India' },
      { name: 'MIT Sloan & Carnegie Mellon University', location: 'USA', type: 'Global' }
    ],
    skills: ['Process Mapping & Documentation', 'Prompt Engineering & Evaluation', 'APIs & No-Code Automation (n8n / Zapier / Make)', 'Python Basics & Spreadsheets', 'Human-in-the-Loop QA & Privacy Checks'],
    marketOutlook: 'Fast-growing cross-industry role as organisations redesign finance, HR, sales, support, and operations workflows around AI agents.',
    salaryRange: '₹8 - 28+ LPA in India | $85k - $165k+ globally'
  },

  'Robotics Technician': {
    id: 'robotics-technician',
    name: 'Robotics Technician',
    category: 'Technology & Engineering',
    recommendedStream: 'ITI / Diploma in Mechatronics, Electrical, Electronics or Mechanical / Science (PCM)',
    overview: 'Installs, calibrates, maintains, and troubleshoots industrial robots, service robots, sensors, actuators, and control systems. Keeps Physical AI operating safely and reliably in factories, warehouses, hospitals, and labs.',
    courses: [
      { title: 'Robotics Foundations & Safety Diagnostics', platform: 'SWAYAM / NPTEL', duration: '8 weeks', level: 'Beginner' },
      { title: 'PLC, SCADA & Industrial Automation', platform: 'Udemy / Coursera', duration: '6 weeks', level: 'Intermediate' },
      { title: 'ROS 2 Basics & Hardware Interfacing', platform: 'The Construct / ROS.org', duration: '6 weeks', level: 'Intermediate' }
    ],
    exams: [
      { name: 'State Polytechnic CET / ITI Admissions', fullForm: 'Diploma in Mechatronics / Electrical / Electronics', description: 'Direct hands-on vocational and diploma pathway into industrial robotics and maintenance.' },
      { name: 'JEE Main', fullForm: 'Joint Entrance Examination Main', description: 'Entry to B.Tech programs in Mechatronics, Mechanical, Electrical, and Robotics Engineering.' }
    ],
    institutions: [
      { name: 'Industrial Training Institutes (ITIs) & NSTIs', location: 'Pan-India', type: 'India' },
      { name: 'COEP Technological University & PSG College of Technology', location: 'Pune / Coimbatore, India', type: 'India' },
      { name: 'IIT Kanpur (Centre for Mechatronics)', location: 'Kanpur, India', type: 'India' },
      { name: 'Fraunhofer IPA Training Programmes', location: 'Germany', type: 'Global' }
    ],
    skills: ['Electrical & Mechanical Diagnostics', 'Sensor & Actuator Calibration', 'PLC / Microcontroller Basics', 'Preventive Maintenance & Safety Protocols', 'Networking & Firmware Troubleshooting'],
    marketOutlook: 'Strong practical demand driven by expanding warehouse automation, EV manufacturing, healthcare robotics, and facility service robots.',
    salaryRange: '₹4 - 16+ LPA in India | $55k - $105k+ globally'
  },

  'Systems Integrator': {
    id: 'systems-integrator',
    name: 'Systems Integrator',
    category: 'Technology & Engineering',
    recommendedStream: 'Science (PCM) / Computer Science / Electronics / Mechatronics',
    overview: 'Connects robots, cameras, edge sensors, software APIs, databases, and legacy enterprise platforms into a single reliable end-to-end workflow. Focuses on interoperability, uptime, latency, safety handoffs, and real-world deployment.',
    courses: [
      { title: 'REST APIs, Databases & System Architecture', platform: 'Coursera / freeCodeCamp', duration: '8 weeks', level: 'Intermediate' },
      { title: 'Industrial IoT & Edge Computing', platform: 'NPTEL / edX', duration: '8 weeks', level: 'Intermediate' },
      { title: 'House Price Prediction App (End-to-End ML Lab)', platform: 'SERVE Margdarshak', duration: '45 mins', level: 'Beginner' }
    ],
    exams: [
      { name: 'JEE Main & JEE Advanced', fullForm: 'Joint Entrance Examination', description: 'Admission to B.Tech in CSE, ECE, Electrical, or Systems Engineering.' },
      { name: 'GATE (CS / EC / IN)', fullForm: 'Graduate Aptitude Test in Engineering', description: 'Postgraduate entry to M.Tech in Control, Embedded Systems, and Computer Systems.' }
    ],
    institutions: [
      { name: 'IIIT Hyderabad & NIT Surathkal / Trichy', location: 'India', type: 'India' },
      { name: 'IIT Bombay, IIT Madras & IISc Bengaluru', location: 'India', type: 'India' },
      { name: 'Georgia Tech & TU Munich', location: 'USA / Germany', type: 'Global' }
    ],
    skills: ['API & Database Integration (SQL / REST / MQTT)', 'Computer Vision & Camera Pipelines', 'Linux, Docker & Edge Networking', 'Testing, Telemetry & Reliability Engineering', 'Cybersecurity & Hardware Safety Standards'],
    marketOutlook: 'Critical bridge role as organisations move from isolated AI demos to production systems combining physical hardware and cloud software.',
    salaryRange: '₹10 - 36+ LPA in India | $95k - $190k+ globally'
  },

  'Human-AI Operations Lead': {
    id: 'human-ai-operations-lead',
    name: 'Human-AI Operations Lead',
    category: 'Frontier AI & Superintelligence',
    isFrontier: true,
    recommendedStream: 'Any Stream / Management / Psychology / Computer Science',
    overview: 'Redesigns team workflows around human–AI collaboration, trains staff on responsible tool usage, and establishes clear escalation rules for when a person must review, intervene, or take accountability for high-stakes outcomes.',
    courses: [
      { title: 'AGI Architecture & Alignment Lab', platform: 'SERVE Margdarshak', duration: '30 mins', level: 'Intermediate' },
      { title: 'Managing AI Transformation & Change', platform: 'Coursera / Wharton Online', duration: '5 weeks', level: 'Intermediate' },
      { title: 'AI Governance, Risk & Human Oversight', platform: 'edX (Linux Foundation)', duration: '6 weeks', level: 'Intermediate' }
    ],
    exams: [
      { name: 'CAT / XAT', fullForm: 'Common Admission Test / Xavier Aptitude Test', description: 'Admission to MBA and Digital Transformation programs at IIMs and top B-schools.' },
      { name: 'CUET (UG/PG)', fullForm: 'Common University Entrance Test', description: 'Entry to interdisciplinary programs in Management, Psychology, and Technology Policy.' }
    ],
    institutions: [
      { name: 'IIM Ahmedabad, Bangalore & Calcutta', location: 'India', type: 'India' },
      { name: 'ISB Hyderabad', location: 'Hyderabad, India', type: 'India' },
      { name: 'IIT Delhi (Dept. of Management Studies)', location: 'New Delhi, India', type: 'India' },
      { name: 'Stanford HAI & Oxford Saïd Business School', location: 'USA / UK', type: 'Global' }
    ],
    skills: ['Change Management & Team Training', 'Human-in-the-Loop Process Design', 'Risk Escalation & Accountability Frameworks', 'Quality Evaluation & Error Tracking', 'Cross-Functional Communication & Trust'],
    marketOutlook: 'Rapidly emerging leadership role needed across healthcare, finance, retail, education, and logistics to turn AI tools into safe, measurable team performance.',
    salaryRange: '₹15 - 50+ LPA in India | $125k - $250k+ globally'
  }
};

/**
 * Intelligent resolver that returns detailed career metadata.
 * If the exact career name is in the catalog, it returns the rich profile.
 * Otherwise, it creates a tailored, high-quality structure matching the category or name.
 */
export function getCareerDetails(careerName: string): CareerDetailInfo {
  if (!careerName) {
    return CAREER_CATALOG['AGI & Superintelligence'];
  }

  // Exact match
  if (CAREER_CATALOG[careerName]) {
    return CAREER_CATALOG[careerName];
  }

  // Case-insensitive or partial match
  const lower = careerName.toLowerCase().trim();
  const matchedKey = Object.keys(CAREER_CATALOG).find(key => 
    key.toLowerCase() === lower || 
    lower.includes(key.toLowerCase()) || 
    key.toLowerCase().includes(lower)
  );

  if (matchedKey) {
    return CAREER_CATALOG[matchedKey];
  }

  // Dynamic fallback for any other career item
  return {
    id: lower.replace(/[^a-z0-9]+/g, '-'),
    name: careerName,
    category: 'Specialized Professional Pathway',
    recommendedStream: 'Higher Secondary 10+2 aligned with discipline (PCM/PCB/Commerce/Humanities)',
    overview: `${careerName} is a high-growth career path demanding specialized domain knowledge, continuous learning, and practical problem-solving skills to excel in modern industry and research.`,
    courses: [
      { title: `Foundations of ${careerName}`, platform: 'Coursera / edX', duration: '6-8 weeks', level: 'Beginner-Intermediate' },
      { title: 'Applied Industry Methodologies & Best Practices', platform: 'LinkedIn Learning', duration: '4 weeks', level: 'Intermediate' },
      { title: 'Advanced Research and Analytical Frameworks', platform: 'University Online / NPTEL', duration: '10 weeks', level: 'Advanced' }
    ],
    exams: [
      { name: 'National Entrance Examination', fullForm: 'CUET / JEE / GATE / National Level Test', description: `Standard competitive entrance examination required for premier undergraduate and postgraduate programs in ${careerName}.` }
    ],
    institutions: [
      { name: 'Premier Indian Central Universities & IITs/IIMs', location: 'India', type: 'India' },
      { name: 'National Institutes of Technology & Specialized Research Councils', location: 'India', type: 'India' },
      { name: 'World Top 100 QS Ranked Universities', location: 'Global', type: 'Global' }
    ],
    skills: ['Domain Expertise', 'Analytical Problem Solving', 'Digital & Computational Literacy', 'Effective Communication', 'Project Management'],
    marketOutlook: 'Strong industry demand with expanding cross-disciplinary applications across India and global markets.',
    salaryRange: 'Competitive industry benchmark commensurate with expertise'
  };
}
