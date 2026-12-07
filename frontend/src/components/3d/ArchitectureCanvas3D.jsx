import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { CONSORTIUM_ORGS, ARCHITECTURE_STEPS } from '../../data/architectureData';

export default function ArchitectureCanvas3D({
  activeStep = 0,
  scenario,
  explodeBlock = false,
  cameraPreset = null,
  lang = 'en'
}) {
  const mountRef = useRef(null);
  const activeStepRef = useRef(activeStep);
  activeStepRef.current = activeStep;
  const scenarioRef = useRef(scenario);
  scenarioRef.current = scenario;
  const explodeRef = useRef(explodeBlock);
  explodeRef.current = explodeBlock;

  const targetCamPosRef = useRef(new THREE.Vector3(0, 16, 22));
  const targetLookAtRef = useRef(new THREE.Vector3(0, 0.8, 0));
  const shouldLerpCamRef = useRef(true);

  // Sync camera target whenever step or preset changes
  useEffect(() => {
    shouldLerpCamRef.current = true;
    if (cameraPreset === 'overview') {
      targetCamPosRef.current.set(0, 17, 23);
      targetLookAtRef.current.set(0, 0.8, 0);
      return;
    }
    if (cameraPreset === 'orderer') {
      targetCamPosRef.current.set(-1.8, 8.2, 10.0);
      targetLookAtRef.current.set(-1.8, 1.4, -1.8);
      return;
    }
    if (cameraPreset === 'block') {
      targetCamPosRef.current.set(11.4, 4.6, 8.8);
      targetLookAtRef.current.set(9.4, 1.4, 2.2);
      return;
    }
    if (cameraPreset === 'peers') {
      targetCamPosRef.current.set(0, 8.5, 5.5);
      targetLookAtRef.current.set(0, 1.6, -7.2);
      return;
    }

    const st = ARCHITECTURE_STEPS[Math.min(Math.max(activeStep, 0), ARCHITECTURE_STEPS.length - 1)];
    if (st) {
      targetCamPosRef.current.set(...st.camPos);
      targetLookAtRef.current.set(...st.camTarget);
    }
  }, [activeStep, cameraPreset]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isMobile = window.innerWidth < 768;
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x0b0b0c, 0.012);

    const camera = new THREE.PerspectiveCamera(42, container.clientWidth / container.clientHeight, 0.1, 150);
    camera.position.set(0, 17, 23);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isMobile,
      alpha: true,
      powerPreference: 'high-performance'
    });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.2 : 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.maxPolarAngle = Math.PI / 2 - 0.05;
    controls.minDistance = 4;
    controls.maxDistance = 42;

    // Stop auto-lerp if user manually grabs the 3D scene
    const handleUserInteract = () => {
      shouldLerpCamRef.current = false;
    };
    controls.addEventListener('start', handleUserInteract);

    // Helper: Crisp 3D Label Sprite Generator
    const createLabelSprite = (text, subtext = '', bg = 'rgba(11, 11, 12, 0.85)', border = '#38BDF8', scaleW = 3.2) => {
      const canvas = document.createElement('canvas');
      canvas.width = 512;
      canvas.height = subtext ? 140 : 96;
      const ctx = canvas.getContext('2d');

      // Rounded pill background
      ctx.fillStyle = bg;
      ctx.strokeStyle = border;
      ctx.lineWidth = 4;
      const r = 22;
      const w = canvas.width - 12;
      const h = canvas.height - 12;
      ctx.beginPath();
      ctx.moveTo(6 + r, 6);
      ctx.lineTo(6 + w - r, 6);
      ctx.quadraticCurveTo(6 + w, 6, 6 + w, 6 + r);
      ctx.lineTo(6 + w, 6 + h - r);
      ctx.quadraticCurveTo(6 + w, 6 + h, 6 + w - r, 6 + h);
      ctx.lineTo(6 + r, 6 + h);
      ctx.quadraticCurveTo(6, 6 + h, 6, 6 + h - r);
      ctx.lineTo(6, 6 + r);
      ctx.quadraticCurveTo(6, 6, 6 + r, 6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 34px "Inter", Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, canvas.width / 2, subtext ? 48 : canvas.height / 2);

      if (subtext) {
        ctx.fillStyle = border;
        ctx.font = '600 24px monospace';
        ctx.fillText(subtext, canvas.width / 2, 98);
      }

      const tex = new THREE.CanvasTexture(canvas);
      tex.needsUpdate = true;
      const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
      const sprite = new THREE.Sprite(mat);
      const aspect = canvas.height / canvas.width;
      sprite.scale.set(scaleW, scaleW * aspect, 1);
      return sprite;
    };

    // Lighting
    const ambient = new THREE.AmbientLight(0xffffff, 1.15);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xfff7ed, 2.0);
    keyLight.position.set(12, 24, 14);
    scene.add(keyLight);

    const blueRim = new THREE.PointLight(0x38bdf8, 4.5, 45);
    blueRim.position.set(-10, 10, -8);
    scene.add(blueRim);

    const orangeRim = new THREE.PointLight(0xff6a1a, 4.0, 45);
    orangeRim.position.set(10, 9, 8);
    scene.add(orangeRim);

    // Base Architecture Grid Floor
    const gridHelper = new THREE.GridHelper(38, 38, 0x27272a, 0x18181b);
    gridHelper.position.y = -0.05;
    scene.add(gridHelper);

    const floorGeo = new THREE.BoxGeometry(36, 0.2, 22);
    const floorMat = new THREE.MeshStandardMaterial({ color: 0x0e0e11, roughness: 0.9, metalness: 0.1 });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.position.y = -0.16;
    scene.add(floor);

    // =========================================================================
    // MIDDLE TIER: KisanTraceChannel Enclosure (Z = 0)
    // =========================================================================
    const channelDeckGeo = new THREE.BoxGeometry(26, 0.18, 8.2);
    const channelDeckMat = new THREE.MeshPhysicalMaterial({
      color: 0x0f172a,
      roughness: 0.25,
      metalness: 0.2,
      transparent: true,
      opacity: 0.85
    });
    const channelDeck = new THREE.Mesh(channelDeckGeo, channelDeckMat);
    channelDeck.position.set(0, 0.05, 0);
    scene.add(channelDeck);

    // Glowing Channel Border Wireframe
    const channelEdges = new THREE.EdgesGeometry(new THREE.BoxGeometry(26.1, 0.24, 8.3));
    const channelLine = new THREE.LineSegments(
      channelEdges,
      new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.65 })
    );
    channelLine.position.set(0, 0.06, 0);
    scene.add(channelLine);

    const channelLabel = createLabelSprite('KisanTraceChannel', 'Shared Ledger & Consortium Bus', 'rgba(15, 23, 42, 0.9)', '#38BDF8', 4.6);
    channelLabel.position.set(-8.5, 0.6, 3.6);
    scene.add(channelLabel);

    // =========================================================================
    // TOP TIER: 6 CONSORTIUM ORGANIZATIONS (CA + MSP + Peer0.OrgX)
    // =========================================================================
    const orgMeshes = {};
    CONSORTIUM_ORGS.forEach((org) => {
      const g = new THREE.Group();
      g.position.set(org.x, 0, -7.2);
      const colHex = new THREE.Color(org.color);

      // Org Base Platform
      const baseGeo = new THREE.BoxGeometry(4.2, 0.25, 3.6);
      const baseMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.5, metalness: 0.2 });
      const base = new THREE.Mesh(baseGeo, baseMat);
      base.position.y = 0.12;
      g.add(base);

      // Colored Front Accent Strip
      const stripGeo = new THREE.BoxGeometry(4.22, 0.12, 0.12);
      const stripMat = new THREE.MeshBasicMaterial({ color: colHex });
      const strip = new THREE.Mesh(stripGeo, stripMat);
      strip.position.set(0, 0.2, 1.8);
      g.add(strip);

      // 1. CA Tower (Issues X.509 Certs)
      const caGeo = new THREE.CylinderGeometry(0.32, 0.36, 1.1, 8);
      const caMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.5, roughness: 0.3 });
      const caMesh = new THREE.Mesh(caGeo, caMat);
      caMesh.position.set(-1.2, 0.8, -0.7);
      g.add(caMesh);

      const caCap = new THREE.Mesh(
        new THREE.CylinderGeometry(0.34, 0.34, 0.1, 8),
        new THREE.MeshBasicMaterial({ color: 0xfbbf24 })
      );
      caCap.position.set(-1.2, 1.38, -0.7);
      g.add(caCap);

      // 2. MSP Identity Gate (Diamond/Octahedron Shield)
      const mspGeo = new THREE.OctahedronGeometry(0.38, 0);
      const mspMat = new THREE.MeshStandardMaterial({
        color: 0xef4444,
        emissive: 0x7f1d1d,
        emissiveIntensity: 0.5,
        roughness: 0.2,
        metalness: 0.4
      });
      const mspMesh = new THREE.Mesh(mspGeo, mspMat);
      mspMesh.position.set(1.2, 0.95, -0.7);
      g.add(mspMesh);

      // 3. Peer0.OrgX Server Rack (Endorse + Commit)
      const peerGeo = new THREE.BoxGeometry(1.1, 1.65, 1.0);
      const peerMat = new THREE.MeshStandardMaterial({
        color: 0x1e293b,
        emissive: colHex,
        emissiveIntensity: 0.15,
        metalness: 0.6,
        roughness: 0.25
      });
      const peerMesh = new THREE.Mesh(peerGeo, peerMat);
      peerMesh.position.set(0, 1.05, 0.65);
      g.add(peerMesh);

      // Glowing Peer Status Ring
      const ringGeo = new THREE.TorusGeometry(0.75, 0.045, 12, 28);
      ringGeo.rotateX(Math.PI / 2);
      const ringMat = new THREE.MeshBasicMaterial({ color: colHex, transparent: true, opacity: 0.6 });
      const peerRing = new THREE.Mesh(ringGeo, ringMat);
      peerRing.position.set(0, 0.32, 0.65);
      g.add(peerRing);

      // Labels
      const orgLbl = createLabelSprite(`${org.short}: ${org.name.split(' ')[0]}`, `${org.peer} • ${org.msp}`, 'rgba(11,11,12,0.9)', org.color, 3.6);
      orgLbl.position.set(0, 2.75, 0.2);
      g.add(orgLbl);

      const caLbl = createLabelSprite('CA', 'Certs', 'rgba(15,23,42,0.85)', '#FBBF24', 1.3);
      caLbl.position.set(-1.2, 1.85, -0.7);
      g.add(caLbl);

      const mspLbl = createLabelSprite('MSP', 'Identity', 'rgba(15,23,42,0.85)', '#EF4444', 1.45);
      mspLbl.position.set(1.2, 1.85, -0.7);
      g.add(mspLbl);

      scene.add(g);
      orgMeshes[org.id] = { group: g, peerMesh, peerMat, peerRing, ringMat, mspMesh, colHex };
    });

    // =========================================================================
    // CHANNEL INTERNAL NODES
    // =========================================================================

    // A. Central MSP Access Control Checkpoint (X = -8.2, Z = 0)
    const mspGateGroup = new THREE.Group();
    mspGateGroup.position.set(-8.2, 0.15, 0);
    const gatePrism = new THREE.Mesh(
      new THREE.CylinderGeometry(0.9, 1.1, 1.8, 6),
      new THREE.MeshPhysicalMaterial({
        color: 0xef4444,
        transparent: true,
        opacity: 0.45,
        roughness: 0.1,
        metalness: 0.2
      })
    );
    gatePrism.position.y = 0.9;
    mspGateGroup.add(gatePrism);
    const gateLabel = createLabelSprite('MSP Access Control', 'Validates X.509 & Roles', 'rgba(30,10,15,0.9)', '#EF4444', 3.4);
    gateLabel.position.set(0, 2.45, 0);
    mspGateGroup.add(gateLabel);
    scene.add(mspGateGroup);

    // B. Chaincode / Smart Contract Engine (X = -1.8, Z = 2.2)
    const chaincodeGroup = new THREE.Group();
    chaincodeGroup.position.set(-1.8, 0.2, 2.2);
    const ccCoreMat = new THREE.MeshPhysicalMaterial({
      color: 0xa855f7,
      emissive: 0x7e22ce,
      emissiveIntensity: 0.4,
      roughness: 0.15,
      metalness: 0.4,
      clearcoat: 0.8
    });
    const ccCore = new THREE.Mesh(new THREE.IcosahedronGeometry(0.75, 0), ccCoreMat);
    ccCore.position.y = 1.2;
    chaincodeGroup.add(ccCore);

    // 4 Orbiting Chaincode Modules (Batch Mgmt, Custody, Quality, Reverse Flow)
    const ccModules = [];
    const modColors = [0x3b82f6, 0x10b981, 0xec4899, 0xef4444];
    for (let m = 0; m < 4; m++) {
      const mod = new THREE.Mesh(
        new THREE.BoxGeometry(0.32, 0.32, 0.32),
        new THREE.MeshStandardMaterial({ color: modColors[m], emissive: modColors[m], emissiveIntensity: 0.3 })
      );
      chaincodeGroup.add(mod);
      ccModules.push(mod);
    }
    const ccLabel = createLabelSprite('Chaincode (Smart Contract)', 'Batch • Custody • QC • Reverse', 'rgba(20,10,35,0.9)', '#A855F7', 4.0);
    ccLabel.position.set(0, 2.55, 0);
    chaincodeGroup.add(ccLabel);
    scene.add(chaincodeGroup);

    // C. Raft Ordering Service Cluster (Orderer1, Orderer2, Orderer3) (X = -1.8, Z = -2.0)
    const ordererGroup = new THREE.Group();
    ordererGroup.position.set(-1.8, 0.15, -2.0);
    const ordererOffsets = [
      { x: 0, z: -0.95, name: 'Orderer1 (Leader)' },
      { x: -1.15, z: 0.75, name: 'Orderer2' },
      { x: 1.15, z: 0.75, name: 'Orderer3' }
    ];
    const ordererNodes = [];
    ordererOffsets.forEach((o, idx) => {
      const oMat = new THREE.MeshStandardMaterial({
        color: idx === 0 ? 0x2563eb : 0x1d4ed8,
        emissive: 0x3b82f6,
        emissiveIntensity: idx === 0 ? 0.45 : 0.2,
        metalness: 0.6,
        roughness: 0.2
      });
      const oMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 1.4, 16), oMat);
      oMesh.position.set(o.x, 0.7, o.z);
      ordererGroup.add(oMesh);

      const oCrown = new THREE.Mesh(
        new THREE.TorusGeometry(0.45, 0.04, 12, 24),
        new THREE.MeshBasicMaterial({ color: idx === 0 ? 0xfacc15 : 0x38bdf8 })
      );
      oCrown.rotation.x = Math.PI / 2;
      oCrown.position.set(o.x, 1.45, o.z);
      ordererGroup.add(oCrown);

      ordererNodes.push({ mesh: oMesh, mat: oMat, crown: oCrown });
    });

    // Raft Consensus Triangle Lines
    const raftPts = [
      new THREE.Vector3(0, 0.9, -0.95),
      new THREE.Vector3(-1.15, 0.9, 0.75),
      new THREE.Vector3(1.15, 0.9, 0.75),
      new THREE.Vector3(0, 0.9, -0.95)
    ];
    const raftLine = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(raftPts),
      new THREE.LineBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.75 })
    );
    ordererGroup.add(raftLine);

    // Block Cutting Chamber preview cube inside Raft cluster
    const cutBlockPreview = new THREE.Mesh(
      new THREE.BoxGeometry(0.55, 0.55, 0.55),
      new THREE.MeshStandardMaterial({ color: 0xff6a1a, emissive: 0xff6a1a, emissiveIntensity: 0.6, transparent: true, opacity: 0.85 })
    );
    cutBlockPreview.position.set(0, 0.85, 0.15);
    ordererGroup.add(cutBlockPreview);

    const ordLabel = createLabelSprite('Raft Ordering Service', 'Orderer1 • Orderer2 • Orderer3', 'rgba(10,20,45,0.92)', '#3B82F6', 4.2);
    ordLabel.position.set(0, 2.45, 0);
    ordererGroup.add(ordLabel);
    scene.add(ordererGroup);

    // D. World State (CouchDB) (X = 7.5, Z = -2.2)
    const couchGroup = new THREE.Group();
    couchGroup.position.set(7.5, 0.15, -2.2);
    const dbMat = new THREE.MeshStandardMaterial({
      color: 0x0284c7,
      emissive: 0x0ea5e9,
      emissiveIntensity: 0.25,
      metalness: 0.5,
      roughness: 0.25
    });
    [-0.65, 0.65].forEach((dx) => {
      for (let tier = 0; tier < 3; tier++) {
        const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.52, 0.35, 24), dbMat);
        disc.position.set(dx, 0.25 + tier * 0.42, 0);
        couchGroup.add(disc);
      }
    });
    const couchLabel = createLabelSprite('World State (CouchDB)', 'Live JSON Key-Value DB', 'rgba(10,25,35,0.9)', '#06B6D4', 3.6);
    couchLabel.position.set(0, 2.15, 0);
    couchGroup.add(couchLabel);
    scene.add(couchGroup);

    // E. Immutable Ledger (Blockchain + Explodable Block #1043) (X = 7.5, Z = 2.2)
    const ledgerGroup = new THREE.Group();
    ledgerGroup.position.set(7.5, 0.2, 2.2);

    // Historical Blocks #1040, #1041, #1042
    const histPositions = [-3.0, -1.6, -0.2];
    histPositions.forEach((bx, idx) => {
      const bMesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.95, 1.05, 0.95),
        new THREE.MeshStandardMaterial({ color: 0x065f46, emissive: 0x10b981, emissiveIntensity: 0.2, roughness: 0.3, metalness: 0.4 })
      );
      bMesh.position.set(bx, 0.6, 0);
      ledgerGroup.add(bMesh);

      // Hash Chain Link connecting to next block
      const linkMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(0.08, 0.08, 0.65, 12),
        new THREE.MeshBasicMaterial({ color: 0x3ddc84 })
      );
      linkMesh.rotation.z = Math.PI / 2;
      linkMesh.position.set(bx + 0.72, 0.6, 0);
      ledgerGroup.add(linkMesh);
    });

    // NEW / ACTIVE BLOCK #1043 (Built in 3 Inspectable Explodable Layers!)
    const activeBlockGroup = new THREE.Group();
    activeBlockGroup.position.set(1.4, 0.1, 0);

    // 1. Bottom Layer: Block Metadata
    const blockMetaMesh = new THREE.Mesh(
      new THREE.BoxGeometry(1.15, 0.34, 1.15),
      new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x059669, emissiveIntensity: 0.45, roughness: 0.25 })
    );
    blockMetaMesh.position.y = 0.2;
    activeBlockGroup.add(blockMetaMesh);

    // 2. Middle Layer: Block Data (Transactions / RWSet)
    const blockDataMesh = new THREE.Mesh(
      new THREE.BoxGeometry(1.15, 0.45, 1.15),
      new THREE.MeshStandardMaterial({ color: 0xff6a1a, emissive: 0xea580c, emissiveIntensity: 0.45, roughness: 0.25 })
    );
    blockDataMesh.position.y = 0.62;
    activeBlockGroup.add(blockDataMesh);

    // 3. Top Layer: Block Header (PrevHash + DataHash)
    const blockHeaderMesh = new THREE.Mesh(
      new THREE.BoxGeometry(1.15, 0.34, 1.15),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.5, roughness: 0.25 })
    );
    blockHeaderMesh.position.y = 1.04;
    activeBlockGroup.add(blockHeaderMesh);

    // Sub-labels that appear when Block #1043 is exploded
    const lblHeader = createLabelSprite('1. Block Header', 'Num #1043 • PrevHash + DataHash', 'rgba(8,25,40,0.95)', '#38BDF8', 2.45);
    lblHeader.position.set(1.55, 2.35, 0);
    lblHeader.visible = false;
    activeBlockGroup.add(lblHeader);

    const lblData = createLabelSprite('2. Block Data', 'Endorsed RWSet + Tx Signatures', 'rgba(35,18,8,0.95)', '#FF6A1A', 2.45);
    lblData.position.set(1.55, 1.38, 0);
    lblData.visible = false;
    activeBlockGroup.add(lblData);

    const lblMeta = createLabelSprite('3. Block Metadata', 'Orderer RaftSig + Valid Mask', 'rgba(8,30,20,0.95)', '#10B981', 2.45);
    lblMeta.position.set(1.55, 0.42, 0);
    lblMeta.visible = false;
    activeBlockGroup.add(lblMeta);

    ledgerGroup.add(activeBlockGroup);

    const ledgerLabel = createLabelSprite('Ledger (Blockchain)', 'Block #1040 → #1041 → #1042 → #1043', 'rgba(6,30,22,0.9)', '#10B981', 4.4);
    ledgerLabel.position.set(-0.6, 2.55, 0);
    ledgerGroup.add(ledgerLabel);
    scene.add(ledgerGroup);

    // =========================================================================
    // BOTTOM TIER: APPLICATIONS, IoT ESP32 SENSORS & OFF-CHAIN SERVICES (Z = +7.2)
    // =========================================================================

    // 1. KisanTrace Client Applications (X = -8.5, Z = 7.2)
    const appGroup = new THREE.Group();
    appGroup.position.set(-8.5, 0, 7.2);
    const appBase = new THREE.Mesh(
      new THREE.BoxGeometry(3.8, 0.25, 2.4),
      new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.5 })
    );
    appBase.position.y = 0.12;
    appGroup.add(appBase);

    [-1.1, 0, 1.1].forEach((ax, i) => {
      const screen = new THREE.Mesh(
        new THREE.BoxGeometry(0.85, 0.7, 0.12),
        new THREE.MeshStandardMaterial({ color: i === 2 ? 0x10b981 : 0x3b82f6, emissive: i === 2 ? 0x10b981 : 0x2563eb, emissiveIntensity: 0.35 })
      );
      screen.position.set(ax, 0.65, 0);
      appGroup.add(screen);
    });
    const appLbl = createLabelSprite('KisanTrace Apps (Client SDK)', 'Dashboards • POS • Farmer QR', 'rgba(12,24,18,0.9)', '#3DDC84', 3.9);
    appLbl.position.set(0, 1.8, 0);
    appGroup.add(appLbl);
    scene.add(appGroup);

    // 2. IoT Layer - ESP32 Sensors (X = 0, Z = 7.2)
    const iotGroup = new THREE.Group();
    iotGroup.position.set(0, 0, 7.2);
    const pcb = new THREE.Mesh(
      new THREE.BoxGeometry(3.2, 0.18, 2.2),
      new THREE.MeshStandardMaterial({ color: 0x065f46, roughness: 0.4, metalness: 0.3 })
    );
    pcb.position.y = 0.18;
    iotGroup.add(pcb);

    const espChip = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 0.22, 0.95),
      new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.8, roughness: 0.2 })
    );
    espChip.position.set(0, 0.35, 0);
    iotGroup.add(espChip);

    const iotLbl = createLabelSprite('IoT Layer - ESP32 Sensors', 'Temp ≤40°C • RH ≤85% • GPS • Shock', 'rgba(25,12,35,0.9)', '#F59E0B', 4.0);
    iotLbl.position.set(0, 1.6, 0);
    iotGroup.add(iotLbl);
    scene.add(iotGroup);

    // 3. Off-Chain Data Services: Turso libSQL + IPFS (X = +8.5, Z = 7.2)
    const offChainGroup = new THREE.Group();
    offChainGroup.position.set(8.5, 0, 7.2);
    const offBase = new THREE.Mesh(
      new THREE.BoxGeometry(3.8, 0.25, 2.4),
      new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.5 })
    );
    offBase.position.y = 0.12;
    offChainGroup.add(offBase);

    // Turso DB Cylinder
    const tursoMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.48, 0.48, 1.1, 20),
      new THREE.MeshStandardMaterial({ color: 0x0ea5e9, emissive: 0x0284c7, emissiveIntensity: 0.3 })
    );
    tursoMesh.position.set(-0.85, 0.8, 0);
    offChainGroup.add(tursoMesh);

    // IPFS Cube
    const ipfsMesh = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.55, 0),
      new THREE.MeshStandardMaterial({ color: 0x3ddc84, emissive: 0x059669, emissiveIntensity: 0.35 })
    );
    ipfsMesh.position.set(0.85, 0.85, 0);
    offChainGroup.add(ipfsMesh);

    const offLbl = createLabelSprite('Off-Chain Data Services', 'Turso / libSQL • IPFS • Excel', 'rgba(10,22,35,0.9)', '#38BDF8', 3.9);
    offLbl.position.set(0, 1.9, 0);
    offChainGroup.add(offLbl);
    scene.add(offChainGroup);

    // =========================================================================
    // STATIC CONNECTION PIPES BETWEEN LAYERS
    // =========================================================================
    const pipeMat = new THREE.LineBasicMaterial({ color: 0x334155, transparent: true, opacity: 0.55 });
    const addPipe = (p1, p2) => {
      const g = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(...p1), new THREE.Vector3(...p2)]);
      scene.add(new THREE.Line(g, pipeMat));
    };

    CONSORTIUM_ORGS.forEach((org) => {
      addPipe([org.x, 0.3, -5.4], [org.x * 0.75, 0.15, -4.1]);
    });
    addPipe([-8.5, 0.3, 6.0], [-8.2, 0.3, 0.8]); // Apps -> MSP Gate
    addPipe([0, 0.3, 6.0], [-1.8, 0.3, 2.8]);    // ESP32 -> Chaincode
    addPipe([8.5, 0.3, 6.0], [7.5, 0.3, 2.8]);   // Ledger -> Off-chain
    addPipe([-1.8, 0.8, 2.2], [-1.8, 0.8, -1.2]); // Chaincode -> Orderer
    addPipe([-0.6, 0.8, -2.0], [6.5, 0.8, 2.2]);  // Orderer -> Ledger
    addPipe([7.5, 0.8, 1.5], [7.5, 0.8, -1.5]);   // Ledger -> CouchDB

    // =========================================================================
    // ANIMATED DATA PACKETS POOL FOR LIVE 3D FLOW
    // =========================================================================
    const packetPool = [];
    for (let p = 0; p < 8; p++) {
      const pkt = new THREE.Mesh(
        new THREE.SphereGeometry(0.24, 16, 16),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
      );
      const glow = new THREE.PointLight(0x38bdf8, 1.8, 5);
      pkt.add(glow);
      pkt.visible = false;
      scene.add(pkt);
      packetPool.push({ mesh: pkt, light: glow });
    }

    const movePacketAlong = (pktIdx, from, to, t, colorHex) => {
      const p = packetPool[pktIdx];
      if (!p) return;
      p.mesh.visible = true;
      p.mesh.material.color.setHex(colorHex);
      p.light.color.setHex(colorHex);
      const vFrom = new THREE.Vector3(...from);
      const vTo = new THREE.Vector3(...to);
      const mid = new THREE.Vector3().addVectors(vFrom, vTo).multiplyScalar(0.5);
      mid.y += 1.6;
      const curve = new THREE.QuadraticBezierCurve3(vFrom, mid, vTo);
      const pos = curve.getPoint(t % 1);
      p.mesh.position.copy(pos);
    };

    // Resize listener
    const handleResize = () => {
      if (!container) return;
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener('resize', handleResize);

    // =========================================================================
    // RENDER & ANIMATION LOOP
    // =========================================================================
    let animId;
    const clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const delta = clock.getDelta();
      const elapsed = clock.getElapsedTime();

      // Smooth camera transition unless user grabbed OrbitControls
      if (shouldLerpCamRef.current) {
        camera.position.lerp(targetCamPosRef.current, 0.055);
        controls.target.lerp(targetLookAtRef.current, 0.055);
      }
      controls.update();

      const stepIdx = activeStepRef.current; // 0..6 (representing Steps 1..7)
      const currentScen = scenarioRef.current;
      const endorseIds = currentScen?.endorseOrgs || ['org1', 'org6'];

      // Animate Chaincode core & 4 modules
      ccCore.rotation.y += delta * 0.7;
      ccCore.rotation.x += delta * 0.35;
      ccModules.forEach((mod, m) => {
        const ang = elapsed * 1.4 + (m * Math.PI) / 2;
        mod.position.set(Math.cos(ang) * 1.25, 1.2 + Math.sin(elapsed * 2 + m) * 0.15, Math.sin(ang) * 1.25);
        mod.rotation.y += delta * 1.5;
      });

      // Animate MSP Gate & IPFS crystal
      gatePrism.rotation.y += delta * 0.6;
      ipfsMesh.rotation.y += delta * 0.8;
      cutBlockPreview.rotation.y += delta * 1.1;

      // Highlight active Endorsing Peers
      CONSORTIUM_ORGS.forEach((org) => {
        const obj = orgMeshes[org.id];
        const isEndorser = endorseIds.includes(org.id);
        obj.mspMesh.rotation.y += delta * 1.2;

        if (stepIdx === 1 || stepIdx === 2) {
          // Step 2 & 3: Highlight Endorsing Orgs!
          obj.peerMat.emissiveIntensity = isEndorser ? 0.65 + Math.sin(elapsed * 6) * 0.25 : 0.08;
          obj.ringMat.opacity = isEndorser ? 1.0 : 0.2;
          obj.peerRing.scale.setScalar(isEndorser ? 1.08 + Math.sin(elapsed * 6) * 0.06 : 1.0);
        } else if (stepIdx === 4 || stepIdx === 5) {
          // Step 5 & 6: All 6 Orgs receive & commit block
          obj.peerMat.emissiveIntensity = 0.45 + Math.sin(elapsed * 4) * 0.15;
          obj.ringMat.opacity = 0.85;
          obj.peerRing.scale.setScalar(1.0);
        } else {
          obj.peerMat.emissiveIntensity = 0.18;
          obj.ringMat.opacity = 0.45;
          obj.peerRing.scale.setScalar(1.0);
        }
      });

      // Highlight Raft Orderers during Step 4 (index 3)
      ordererNodes.forEach((o, i) => {
        if (stepIdx === 3) {
          o.mat.emissiveIntensity = 0.6 + Math.sin(elapsed * 8 + i) * 0.35;
          o.crown.scale.setScalar(1.1 + Math.sin(elapsed * 7 + i) * 0.1);
        } else {
          o.mat.emissiveIntensity = i === 0 ? 0.4 : 0.2;
          o.crown.scale.setScalar(1.0);
        }
      });

      // Explode Block #1043 layers cleanly during Step 7 (index 6) OR explodeBlock toggle
      const isExploded = explodeRef.current || stepIdx === 6;
      const targetMetaY = isExploded ? 0.35 : 0.20;
      const targetDataY = isExploded ? 1.35 : 0.62;
      const targetHeadY = isExploded ? 2.35 : 1.04;

      blockMetaMesh.position.y += (targetMetaY - blockMetaMesh.position.y) * 0.08;
      blockDataMesh.position.y += (targetDataY - blockDataMesh.position.y) * 0.08;
      blockHeaderMesh.position.y += (targetHeadY - blockHeaderMesh.position.y) * 0.08;
      lblHeader.visible = isExploded;
      lblData.visible = isExploded;
      lblMeta.visible = isExploded;

      // Reset packet pool each frame then assign active packets based on step
      packetPool.forEach((p) => { p.mesh.visible = false; });
      const tSlow = (elapsed * 0.55) % 1;

      if (stepIdx === 0) {
        // Step 1: Client App -> MSP Gate -> Endorsing Peers
        movePacketAlong(0, [-8.5, 1.0, 7.2], [-8.2, 1.2, 0], tSlow, 0x38bdf8);
        const firstOrg = CONSORTIUM_ORGS.find(o => o.id === endorseIds[0]) || CONSORTIUM_ORGS[0];
        movePacketAlong(1, [-8.2, 1.2, 0], [firstOrg.x, 1.4, -6.5], (tSlow + 0.4) % 1, 0xef4444);
        if (currentScen?.id === 'Quarantine') {
          movePacketAlong(2, [0, 0.8, 7.2], [-8.2, 1.2, 0], tSlow, 0xf59e0b);
        }
      } else if (stepIdx === 1) {
        // Step 2: Endorsing Peers <-> Chaincode <-> CouchDB (simulation)
        endorseIds.forEach((eid, idx) => {
          const org = CONSORTIUM_ORGS.find(o => o.id === eid);
          if (org) {
            movePacketAlong(idx, [org.x, 1.4, -6.5], [-1.8, 1.4, 2.2], tSlow, 0xa855f7);
          }
        });
        movePacketAlong(3, [-1.8, 1.4, 2.2], [7.5, 1.2, -2.2], (tSlow + 0.5) % 1, 0x06b6d4);
      } else if (stepIdx === 2) {
        // Step 3: Endorsing Peers return signed RWSet -> Client SDK
        endorseIds.forEach((eid, idx) => {
          const org = CONSORTIUM_ORGS.find(o => o.id === eid);
          if (org) {
            movePacketAlong(idx, [org.x, 1.4, -6.5], [-8.5, 1.0, 7.2], tSlow, 0x10b981);
          }
        });
      } else if (stepIdx === 3) {
        // Step 4: Client SDK -> Raft Ordering Service (Orderer1 <-> 2 <-> 3)
        movePacketAlong(0, [-8.5, 1.0, 7.2], [-1.8, 1.5, -2.9], tSlow, 0xff6a1a);
        movePacketAlong(1, [-1.8, 1.2, -2.9], [-2.95, 1.2, -1.25], (elapsed * 1.1) % 1, 0xfacc15);
        movePacketAlong(2, [-1.8, 1.2, -2.9], [-0.65, 1.2, -1.25], (elapsed * 1.1) % 1, 0xfacc15);
        cutBlockPreview.scale.setScalar(1 + Math.sin(elapsed * 6) * 0.15);
      } else if (stepIdx === 4) {
        // Step 5: Orderer broadcasts new Block #1043 to ALL 6 Organization Peers!
        CONSORTIUM_ORGS.forEach((org, idx) => {
          movePacketAlong(idx, [-1.8, 1.5, -2.0], [org.x, 1.6, -6.5], tSlow, 0x3b82f6);
        });
      } else if (stepIdx === 5) {
        // Step 6: Peers commit Block -> Ledger + CouchDB + Turso/IPFS off-chain sync
        movePacketAlong(0, [-1.8, 1.4, -2.0], [8.9, 1.2, 2.2], tSlow, 0x10b981);
        movePacketAlong(1, [8.9, 1.2, 2.2], [7.5, 1.2, -2.2], (tSlow + 0.3) % 1, 0x06b6d4);
        movePacketAlong(2, [8.9, 1.2, 2.2], [8.5, 1.2, 7.2], (tSlow + 0.5) % 1, 0x38bdf8);
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animId);
      controls.removeEventListener('start', handleUserInteract);
      controls.dispose();
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
      if (container && renderer.domElement) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div className="relative w-full h-[460px] sm:h-[540px] lg:h-[600px] rounded-3xl overflow-hidden glass-panel border border-white/15 bg-[#09090b] shadow-2xl">
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* Top Left Status Pill */}
      <div className="absolute top-4 left-4 flex items-center gap-2 glass-panel px-3.5 py-1.5 rounded-full border border-white/15 bg-black/70 text-xs font-mono pointer-events-none">
        <span className="w-2.5 h-2.5 rounded-full bg-[#38BDF8] animate-ping" />
        <span className="text-white font-semibold">
          {lang === 'hi' ? 'हाइपरलेजर फैब्रिक 3D लाइव क्लस्टर' : 'HYPERLEDGER FABRIC 3D CONSORTIUM'}
        </span>
      </div>

      {/* Interactive Hint */}
      <div className="absolute bottom-3 left-4 glass-panel px-3 py-1 rounded-full border border-white/10 bg-black/60 text-[11px] text-white/70 pointer-events-none">
        {lang === 'hi'
          ? '🖱️ 360° घुमाने के लिए खींचें • ज़ूम करने के लिए स्क्रॉल करें'
          : '🖱️ Drag to orbit 360° • Scroll to zoom • Right-drag to pan'}
      </div>
    </div>
  );
}
