/**
 * KisanTrace — Hyperledger Fabric Consortium Blockchain Internal Architecture Data
 * Maps directly to the 6-Org Consortium, Raft Ordering Service, MSP, Peers,
 * Chaincode, World State (CouchDB), Block Anatomy, ESP32 IoT, & Off-Chain Turso/IPFS.
 */

export const CONSORTIUM_ORGS = [
  {
    id: 'org1',
    short: 'Org1',
    name: 'Manufacturer Organization',
    partner: 'ABC Fertilizers (NFL)',
    msp: 'ManufacturerMSP',
    peer: 'Peer0.Org1',
    ca: 'CA-Org1',
    color: '#3B82F6',
    x: -12.5,
    roleHi: 'उर्वरक निर्माण, 3-स्तरीय QR और बैच निर्माण',
    roleEn: 'Batch Minting, 3-Level QR Serialization & Genesis Record'
  },
  {
    id: 'org2',
    short: 'Org2',
    name: 'Warehouse Organization',
    partner: 'Storage Partner (CWC)',
    msp: 'WarehouseMSP',
    peer: 'Peer0.Org2',
    ca: 'CA-Org2',
    color: '#10B981',
    x: -7.5,
    roleHi: 'RFID गेट स्कैनिंग, भंडारण और तापमान जांच',
    roleEn: 'RFID Inward Gate Logging, Storage Custody & Routing'
  },
  {
    id: 'org3',
    short: 'Org3',
    name: 'Transporter Organization',
    partner: 'Logistics Fleet (NH-19)',
    msp: 'TransporterMSP',
    peer: 'Peer0.Org3',
    ca: 'CA-Org3',
    color: '#F59E0B',
    x: -2.5,
    roleHi: 'GPS ट्रक ट्रांजिट और ESP32 लाइव सेंसर टेलीमेट्री',
    roleEn: 'GPS Transit Corridor & ESP32 Live IoT Telemetry'
  },
  {
    id: 'org4',
    short: 'Org4',
    name: 'Distributor Organization',
    partner: 'District Distribution Hub',
    msp: 'DistributorMSP',
    peer: 'Peer0.Org4',
    ca: 'CA-Org4',
    color: '#A855F7',
    x: 2.5,
    roleHi: 'थोक पैलेट हैंडशेक और उप-बैच आवंटन',
    roleEn: 'Bulk Pallet QR Handshake & Sub-Lot Allocation'
  },
  {
    id: 'org5',
    short: 'Org5',
    name: 'Retailer Organization',
    partner: 'PM Kisan Seva Kendra',
    msp: 'RetailerMSP',
    peer: 'Peer0.Org5',
    ca: 'CA-Org5',
    color: '#06B6D4',
    x: 7.5,
    roleHi: 'ऑफलाइन POS बिक्री और किसान DBT सत्यापन',
    roleEn: 'Offline-Resilient POS Sale & Farmer DBT Release'
  },
  {
    id: 'org6',
    short: 'Org6',
    name: 'Quality Authority',
    partner: 'CFQCTI Inspection Lab',
    msp: 'QualityMSP',
    peer: 'Peer0.Org6',
    ca: 'CA-Org6',
    color: '#EC4899',
    x: 12.5,
    roleHi: 'लैब सर्टिफिकेट, क्वारंटाइन और रिवर्स-फ्लो नियंत्रण',
    roleEn: 'Lab QC Certification, Quarantine & Reverse-Flow Authority'
  }
];

export const TX_SCENARIOS = [
  {
    id: 'CreateBatch',
    fn: 'CreateBatch()',
    labelEn: 'Create Batch (Manufacturer)',
    labelHi: 'बैच बनाएं (निर्माता - Org1)',
    submitterOrg: 'org1',
    endorseOrgs: ['org1'],
    policyText: 'OR(ManufacturerMSP.peer) → Org1',
    payloadPreview: `{
  "fcn": "CreateBatch",
  "batchId": "BATCH-UREA-2026-9041",
  "npk": "46.2% N",
  "bagQrRoot": "0x4b7890...abcdef0",
  "msp": "ManufacturerMSP"
}`,
    rwSetPreview: `READ:  key="BATCH-9041" (not_found)
WRITE: key="BATCH-9041" -> {status:"CREATED", owner:"Org1", qty:"50MT"}`
  },
  {
    id: 'PublishCertificate',
    fn: 'PublishCertificate()',
    labelEn: 'Publish Lab QC (Org1 + Org6)',
    labelHi: 'लैब सर्टिफिकेट जारी करें (Org1 + Org6)',
    submitterOrg: 'org6',
    endorseOrgs: ['org1', 'org6'],
    policyText: 'AND(ManufacturerMSP.peer, QualityMSP.peer) → Org1 + Org6',
    payloadPreview: `{
  "fcn": "PublishCertificate",
  "batchId": "BATCH-UREA-2026-9041",
  "nitrogen": "46.28%",
  "ipfsCertCid": "QmX9f...kisanCert26",
  "msp": "QualityMSP"
}`,
    rwSetPreview: `READ:  key="BATCH-9041" (v1.0)
WRITE: key="BATCH-9041" -> {qc:"PASSED_A", certHash:"0x89fa...0972"}`
  },
  {
    id: 'TransferCustody',
    fn: 'TransferCustody()',
    labelEn: 'Transfer Custody (Org2 + Org3)',
    labelHi: 'कस्टडी ट्रांसफर (गोदाम + ट्रक)',
    submitterOrg: 'org2',
    endorseOrgs: ['org2', 'org3'],
    policyText: 'AND(CurrentOrg.peer, NextOrg.peer) → Org2 + Org3',
    payloadPreview: `{
  "fcn": "TransferCustody",
  "batchId": "BATCH-UREA-2026-9041",
  "from": "WarehouseMSP",
  "to": "TransporterMSP",
  "vehicle": "UP-32-BT-9014"
}`,
    rwSetPreview: `READ:  key="BATCH-9041" (v2.0, owner="Org2")
WRITE: key="BATCH-9041" -> {owner:"Org3", transit:"NH-19"}`
  },
  {
    id: 'Quarantine',
    fn: 'QuarantineBatch()',
    labelEn: 'IoT >40°C Quarantine (Org6)',
    labelHi: 'तापमान >40°C क्वारंटाइन अलर्ट (Org6)',
    submitterOrg: 'org3',
    endorseOrgs: ['org6'],
    policyText: 'OR(QualityMSP.peer) → Org6 Authority',
    payloadPreview: `{
  "fcn": "QuarantineBatch",
  "batchId": "BATCH-NPK-RECALL-773",
  "esp32Temp": "44.5°C (>40°C LIMIT)",
  "esp32Humidity": "88% (>85% LIMIT)",
  "action": "REVERSE_FLOW_RECALL"
}`,
    rwSetPreview: `READ:  key="BATCH-773" (v3.0)
WRITE: key="BATCH-773" -> {status:"QUARANTINED", dbtLocked:true}`
  }
];

export const ARCHITECTURE_STEPS = [
  {
    step: 1,
    focusNode: 'client_msp',
    camPos: [-6, 8.5, 16],
    camTarget: [-5, 1.5, 3],
    badgeEn: 'STEP 1 · PROPOSAL & MSP',
    badgeHi: 'चरण 1 · ट्रांजैक्शन प्रस्ताव व MSP पहचान',
    titleEn: 'Client Submits Signed Transaction Proposal',
    titleHi: 'ऐप द्वारा MSP डिजिटल हस्ताक्षर के साथ प्रस्ताव भेजना',
    simpleEn:
      'A user (or ESP32 IoT sensor) triggers an action like CreateBatch or Quarantine. Before entering the blockchain, the organization’s CA & MSP attach an X.509 digital ID card so the network knows who sent it.',
    simpleHi:
      'यूज़र ऐप या ESP32 सेंसर नया डेटा भेजता है। नेटवर्क में जाने से पहले संस्था का CA और MSP इस पर पक्का डिजिटल पहचान-पत्र (X.509 सर्टिफिकेट) लगाता है ताकि नकली एंट्री न हो सके।',
    techEn:
      'KisanTrace Client SDK constructs a Proposal payload signed by the user’s ECDSA private key issued by the Org CA. The MSP (Membership Service Provider) maps the certificate to a valid Consortium Role.',
    involvedNodes: ['KisanTrace App SDK', 'Org CA (Issues Certs)', 'MSP Identity Gate']
  },
  {
    step: 2,
    focusNode: 'peers_chaincode',
    camPos: [0, 10.5, 12],
    camTarget: [0, 2.2, -3.5],
    badgeEn: 'STEP 2 · ENDORSEMENT SIMULATION',
    badgeHi: 'चरण 2 · पीयर नोड्स द्वारा चेनकोड सिमुलेशन',
    titleEn: 'Endorsing Peers Execute Chaincode (Simulation)',
    titleHi: 'एंडोर्सिंग पीयर स्मार्ट कॉन्ट्रैक्ट चलाकर जांच करते हैं',
    simpleEn:
      'Required Organization Peers receive the proposal and run the Smart Contract (Chaincode) in a sandbox against the current CouchDB database. Nothing is saved permanently yet — it is just tested and verified.',
    simpleHi:
      'संबंधित संस्थाओं के Peer सर्वर स्मार्ट कॉन्ट्रैक्ट (Chaincode) को चलाकर जांचते हैं कि नियम सही हैं या नहीं। अभी डेटा ब्लॉकचेन में स्थायी रूप से सेव नहीं होता, सिर्फ सिमुलेशन होता है।',
    techEn:
      'Endorsing peers verify the MSP signature, execute Chaincode (Batch Mgmt / Custody Transfer / QC / Reverse Flow) against CouchDB World State, and generate a deterministic Read-Write Set (RWSet).',
    involvedNodes: ['Endorsing Peers (Peer0.OrgX)', 'Chaincode (Smart Contract)', 'World State (CouchDB)']
  },
  {
    step: 3,
    focusNode: 'endorsement_collect',
    camPos: [-6, 9, 13.5],
    camTarget: [-4, 2, 1.5],
    badgeEn: 'STEP 3 · ENDORSEMENT POLICY',
    badgeHi: 'चरण 3 · बहु-संस्था अनुमोदन (Endorsements)',
    titleEn: 'Required Endorsements Collected by Client SDK',
    titleHi: 'जरूरी संस्थाओं की डिजिटल मुहर (RWSet) इकट्ठा होना',
    simpleEn:
      'Each Endorsing Peer sends back a digitally signed approval (RWSet). Depending on the rule — like Org1 + Org6 for a Lab Certificate — the transaction cannot proceed unless all required organizations agree.',
    simpleHi:
      'जांच सही होने पर पीयर नोड्स हस्ताक्षरित मंजूरी वापस भेजते हैं। जैसे लैब सर्टिफिकेट के लिए निर्माता (Org1) और क्वालिटी लैब (Org6) दोनों की मुहर जरूरी होती है।',
    techEn:
      'Peers return ProposalResponse {RWSet, EndorserSignature}. Client SDK inspects the responses to ensure RWSets match identically and satisfy the Channel Endorsement Policy.',
    involvedNodes: ['Peer0.Org1', 'Peer0.Org6', 'Endorsement Policy Engine']
  },
  {
    step: 4,
    focusNode: 'raft_orderer',
    camPos: [-1.5, 8.2, 8.5],
    camTarget: [-1.5, 1.8, -1.8],
    badgeEn: 'STEP 4 · RAFT ORDERING SERVICE',
    badgeHi: 'चरण 4 · राफ्ट ऑर्डरर क्लस्टर द्वारा नया ब्लॉक बनाना',
    titleEn: 'Raft Orderer Cluster Orders & Cuts a New Block',
    titleHi: 'Orderer1, Orderer2, Orderer3 मिलकर नया ब्लॉक बनाते हैं',
    simpleEn:
      'The approved transaction is sent to the Raft Ordering Service (Orderer1, Orderer2, Orderer3). Even if one orderer goes offline, the cluster agrees on the exact time order and packs transactions into a sealed Block.',
    simpleHi:
      'मंजूर ट्रांजैक्शन को 3-नोड Raft Orderer क्लस्टर (Orderer1, Orderer2, Orderer3) में भेजा जाता है। ये सही क्रम तय करके कई ट्रांजैक्शन को मिलाकर एक नया पक्का ब्लॉक (Block #1043) तैयार करते हैं।',
    techEn:
      'Client broadcasts the Endorsed Transaction Envelope to the Raft Ordering Service. Leader Orderer1 replicates log entries to Orderer2 & Orderer3 via Raft consensus, sequences transactions, and cuts Block #1043.',
    involvedNodes: ['Orderer1 (Leader)', 'Orderer2', 'Orderer3', 'Block Cutting Engine']
  },
  {
    step: 5,
    focusNode: 'channel_broadcast',
    camPos: [0, 14, 15],
    camTarget: [0, 2, -3.5],
    badgeEn: 'STEP 5 · CHANNEL DISTRIBUTION',
    badgeHi: 'चरण 5 · सभी पीयर्स को ब्लॉक का वितरण',
    titleEn: 'Block Distributed to All Peers via KisanTraceChannel',
    titleHi: 'चैनल के जरिए सभी 6 संस्थाओं के पीयर को ब्लॉक भेजा जाता है',
    simpleEn:
      'Orderer broadcasts the newly sealed Block #1043 across KisanTraceChannel to all 6 organizations simultaneously — Manufacturer, Warehouse, Transporter, Distributor, Retailer, and Quality Lab — so everyone has the exact same truth.',
    simpleHi:
      'नया बना ब्लॉक KisanTraceChannel के माध्यम से एक साथ सभी 6 संस्थाओं (कारखाना, गोदाम, ट्रक, वितरक, दुकान और लैब) के Peer सर्वरों को भेज दिया जाता है ताकि किसी से कुछ छिपा न रहे।',
    techEn:
      'Ordering Service Deliver API streams Block #1043 over TLS to Anchor/Leading Peers of Org1–Org6 on KisanTraceChannel; Gossip protocol propagates the block across peers inside each Org.',
    involvedNodes: ['KisanTraceChannel', 'Peer0.Org1 .. Peer0.Org6', 'Gossip Protocol']
  },
  {
    step: 6,
    focusNode: 'ledger_commit',
    camPos: [9.5, 7.5, 9.5],
    camTarget: [7.5, 1.5, 0],
    badgeEn: 'STEP 6 · VALIDATE, COMMIT & OFF-CHAIN SYNC',
    badgeHi: 'चरण 6 · सत्यापन, लेजर कमिट, CouchDB व Turso सिंक',
    titleEn: 'Peers Validate, Commit to Ledger & Sync Off-Chain',
    titleHi: 'ब्लॉकचेन व CouchDB अपडेट + Turso/IPFS डेटा सिंक',
    simpleEn:
      'Every Peer double-checks signatures and versions, locks the new Block onto the permanent Blockchain chain, updates live CouchDB state, and syncs analytics to Turso DB & PDF certificates to IPFS.',
    simpleHi:
      'हर Peer हस्ताक्षर और वर्जन की अंतिम जांच करके ब्लॉक को स्थायी Blockchain में जोड़ देता है। साथ ही CouchDB लाइव स्टेट अपडेट होता है और रिपोर्ट्स के लिए Turso DB व IPFS सिंक हो जाते हैं।',
    techEn:
      'VSCC validates Endorsement Policy & MSP certs; MVCC checks ReadSet key versions to prevent double-spends. Block #1043 appends to immutable Ledger, CouchDB updates World State, and backend pushes events to Turso libSQL & IPFS.',
    involvedNodes: ['Ledger (Blockchain)', 'World State (CouchDB)', 'Turso / libSQL & IPFS']
  },
  {
    step: 7,
    focusNode: 'block_anatomy',
    camPos: [10.5, 5.2, 6.2],
    camTarget: [7.5, 1.8, 2.2],
    badgeEn: 'STEP 7 · INSIDE A BLOCK (3D EXPLODED)',
    badgeHi: 'चरण 7 · ब्लॉक के अंदर क्या होता है? (3D संरचना)',
    titleEn: 'Anatomy of a Hyperledger Fabric Block',
    titleHi: 'एक ब्लॉक के 3 मुख्य हिस्से: Header, Data और Metadata',
    simpleEn:
      'Look inside the exploded 3D Block! Every block has 3 layers: (1) Header — links via SHA-256 hash to the previous block so nobody can tamper with history, (2) Data — holds the endorsed fertilizer transactions, (3) Metadata — stores Orderer & Peer validation stamps.',
    simpleHi:
      'इस खुले हुए 3D ब्लॉक के अंदर देखें! हर ब्लॉक के 3 भाग होते हैं: (1) Header — पिछले ब्लॉक का क्रिप्टोग्राफिक हैश (ताकि कोई पुराना रिकॉर्ड न बदल सके), (2) Data — खाद बैच व कस्टडी के असली ट्रांजैक्शन, (3) Metadata — ऑर्डरर और पीयर्स के सत्यापन सिग्नेचर।',
    techEn:
      'Block #1043 Structure: Header {Number: 1043, PreviousHash: 0x9c4e...81a2, DataHash: 0x3b7f...c901} | Data {Envelope[Payload(RWSet), Endorsements(Org1, Org6)]} | Metadata {OrdererRaftSig, TxValidationFilter[VALID]}.',
    involvedNodes: ['Block Header (SHA-256 Link)', 'Block Data (RWSet + Sigs)', 'Block Metadata (Validation Mask)']
  }
];

export const COMPONENT_DICTIONARY = [
  {
    id: 'orderer',
    name: 'Raft Ordering Service (Orderer1, 2, 3)',
    tag: 'Consensus & Block Factory',
    color: '#3B82F6',
    descEn:
      'A crash-fault-tolerant 3-node Raft cluster that establishes strict chronological order for transactions across the consortium and packages them into immutable Blocks.',
    descHi:
      '3 ऑर्डरर नोड्स का क्लस्टर जो ट्रांजैक्शन का सही क्रम तय करता है और उन्हें पक्के ब्लॉक (Blocks) में पैक करता है।'
  },
  {
    id: 'peer',
    name: 'Organization Peers (Peer0.Org1–Org6)',
    tag: 'Endorse + Validate + Commit',
    color: '#10B981',
    descEn:
      'Host Chaincode (Smart Contracts), CouchDB World State, and a copy of the Blockchain Ledger. Each peer simulates proposals (Endorsement) and validates committed blocks.',
    descHi:
      'हर संस्था का अपना सर्वर नोड जो स्मार्ट कॉन्ट्रैक्ट चलाता है, ब्लॉक की जांच करता है और लेजर की कॉपी सुरक्षित रखता है।'
  },
  {
    id: 'msp',
    name: 'MSP & Certificate Authority (CA)',
    tag: 'Identity & Access Control',
    color: '#EF4444',
    descEn:
      'The CA issues X.509 cryptographic certificates; the MSP translates those identities into consortium roles (ManufacturerMSP, QualityMSP, etc.) and enforces access control.',
    descHi:
      'CA डिजिटल सर्टिफिकेट जारी करता है और MSP जांचता है कि किस संस्था को क्या अधिकार है (Role-Based Access Control)।'
  },
  {
    id: 'chaincode',
    name: 'Chaincode & Channel (KisanTraceChannel)',
    tag: 'Business Logic & Privacy',
    color: '#A855F7',
    descEn:
      'Channel isolates the shared ledger for authorized organizations. Chaincode enforces Batch Management, Custody Transfer, Quality Control, and Automated Reverse Flow.',
    descHi:
      'चैनल अधिकृत संस्थाओं का निजी नेटवर्क है और चेनकोड खाद के नियम (जैसे 40°C से ज्यादा पर वापसी) लागू करता है।'
  },
  {
    id: 'storage',
    name: 'World State (CouchDB) + Ledger + Off-Chain',
    tag: 'On-Chain & Off-Chain Sync',
    color: '#06B6D4',
    descEn:
      'Blockchain Ledger stores the unchangeable history of blocks; CouchDB caches the latest values for fast lookup; Turso libSQL & IPFS handle analytics, Excel reports, and lab docs.',
    descHi:
      'Ledger में पूरा इतिहास, CouchDB में ताजा स्थिति, और Turso DB व IPFS में रिपोर्ट्स व लैब दस्तावेज सेव होते हैं।'
  }
];
