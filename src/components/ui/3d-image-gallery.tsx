"use client";

import React, { Suspense, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useLoader } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";

import r1 from "@/assets/team/r1.jpg";
import r2 from "@/assets/team/r2.jpg";
import r3 from "@/assets/team/r3.jpg";
import r4 from "@/assets/team/r4.jpg";
import r5 from "@/assets/team/r5.jpg";
import r7 from "@/assets/team/r7.jpg";
import r8 from "@/assets/team/r8.jpg";
import r9 from "@/assets/team/r9.jpg";
import r10 from "@/assets/team/r10.jpg";
import r11 from "@/assets/team/r11.jpg";
import r12 from "@/assets/team/r12.jpg";
import r13 from "@/assets/team/r13.jpg";
import r14 from "@/assets/team/r14.jpg";
import r15 from "@/assets/team/r15.jpg";
import r16 from "@/assets/team/r16.jpg";
import r17 from "@/assets/team/r17.jpg";
import r18 from "@/assets/team/r18.jpg";
import r19 from "@/assets/team/r19.jpg";
import r20 from "@/assets/team/r20.jpg";
import r21 from "@/assets/team/r21.jpg";

export type TeamMember = {
  id: string;
  imageUrl: string;
  name: string;
  role: string;
  location: string;
  blurb: string;
};

export const TEAM_MEMBERS: TeamMember[] = [
  { id: "1", imageUrl: r1, name: "Camila Rojas", role: "Design Lead", location: "Arlington VA", blurb: "Owns the pixel language. Turns rough ideas into screens people understand instantly." },
  { id: "2", imageUrl: r2, name: "Rafael Moreno", role: "Product Engineer, Front End", location: "Remote, Brazil", blurb: "Builds the parts of Summon you actually touch. Argues about spacing, wins most of the time." },
  { id: "3", imageUrl: r3, name: "Yuna Kim", role: "Summon Dev, Bench", location: "Brooklyn NY", blurb: "Takes late night summons. Fixes broken auth flows before the coffee gets cold." },
  { id: "4", imageUrl: r4, name: "Marco Alvarez", role: "Customer Support Lead", location: "Miami FL", blurb: "First human you meet when something breaks. Answers fast, never with a script." },
  { id: "5", imageUrl: r5, name: "Bilal Qureshi", role: "Staff Backend Engineer", location: "Lahore, Pakistan", blurb: "Keeps sessions, payouts and the audit chain honest under real load." },
  { id: "7", imageUrl: r7, name: "Ha-eun Park", role: "AI Engineer", location: "Seoul, South Korea", blurb: "Tunes the build agents so the first pass is closer to right." },
  { id: "8", imageUrl: r8, name: "Erik Lund", role: "Summon Dev, Bench", location: "Remote, Sweden", blurb: "Data and integrations specialist. Explains the fix in plain English every time." },
  { id: "9", imageUrl: r9, name: "Andre Silva", role: "People Operations", location: "Arlington VA", blurb: "Runs hiring and onboarding for the core team and the worldwide bench." },
  { id: "10", imageUrl: r10, name: "Grace Lin", role: "QA and Verification Lead", location: "Remote, Singapore", blurb: "Reads every work record twice. If a fix is not proven, it does not ship." },
  { id: "11", imageUrl: r11, name: "Imran Sheikh", role: "Engineering Manager", location: "Arlington VA", blurb: "Keeps the bench organized so a summon always finds the right human." },
  { id: "12", imageUrl: r12, name: "Aarav Mehta", role: "Summon Dev, Bench", location: "Remote, India", blurb: "Front end debugging specialist. Calm on a live session." },
  { id: "13", imageUrl: r13, name: "Sameer Iqbal", role: "Full Stack Engineer", location: "Remote, Pakistan", blurb: "Builds the session tooling that pairs you with a dev in minutes." },
  { id: "14", imageUrl: r14, name: "Hamza Raza", role: "Product Engineer", location: "Remote, UAE", blurb: "Ships the builder features you use every day." },
  { id: "15", imageUrl: r15, name: "Ana Beltran", role: "Community Lead", location: "Arlington VA", blurb: "Runs the builder community and the early access program." },
  { id: "16", imageUrl: r16, name: "Dev Kapoor", role: "Business Operations", location: "Washington DC", blurb: "Handles payouts, contracts and the boring parts that keep trust intact." },
  { id: "17", imageUrl: r17, name: "Fahad Malik", role: "Solutions Engineer", location: "Remote, Pakistan", blurb: "Works with partners on rollouts and custom cohorts." },
  { id: "18", imageUrl: r18, name: "Rohit Nair", role: "Head of Engineering", location: "Arlington VA", blurb: "Owns the platform roadmap and the reliability bar." },
  { id: "19", imageUrl: r19, name: "Usman Tariq", role: "Security Engineer", location: "Remote, Pakistan", blurb: "Guards the audit chain, access controls and every work record." },
  { id: "20", imageUrl: r20, name: "Summon", role: "Mascot and Build Agent", location: "Everywhere", blurb: "Writes the first pass, then calls in a human when it gets stuck." },
  { id: "21", imageUrl: r21, name: "UB17", role: "Bench Ops Bot", location: "Everywhere", blurb: "Watches the queue and routes every summon to the right human, fast." },
];

/* =========================
   Starfield
   ========================= */

function Starfield() {
  const ref = useRef<THREE.Points>(null);

  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const count = 1800;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 160;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 160;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 160;
    }
    g.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    return g;
  }, []);

  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.y += delta * 0.012;
  });

  useEffect(() => () => geometry.dispose(), [geometry]);

  return (
    <points ref={ref} geometry={geometry}>
      <pointsMaterial color="#ffffff" size={0.35} sizeAttenuation transparent opacity={0.55} />
    </points>
  );
}

/* =========================
   Floating pixel card
   ========================= */

function FloatingCard({
  member,
  position,
  onHover,
}: {
  member: TeamMember;
  position: [number, number, number];
  onHover: (m: TeamMember | null) => void;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);
  const texture = useLoader(THREE.TextureLoader, member.imageUrl);

  useEffect(() => {
    texture.magFilter = THREE.NearestFilter;
    texture.minFilter = THREE.NearestFilter;
    texture.generateMipmaps = false;
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.needsUpdate = true;
  }, [texture]);

  const seed = useMemo(() => Math.random() * Math.PI * 2, []);

  useFrame(({ camera, clock }) => {
    const g = groupRef.current;
    if (!g) return;
    g.lookAt(camera.position);
    const t = clock.getElapsedTime();
    g.position.y = position[1] + Math.sin(t * 0.6 + seed) * 0.35;
    const target = hovered ? 1.18 : 1;
    g.scale.lerp(new THREE.Vector3(target, target, target), 0.12);
  });

  return (
    <group ref={groupRef} position={position}>
      {/* ring */}
      <mesh position={[0, 0, -0.02]}>
        <circleGeometry args={[1.85, 64]} />
        <meshBasicMaterial color={hovered ? "#F97316" : "#2a2a2a"} transparent opacity={hovered ? 1 : 0.85} />
      </mesh>
      <mesh
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          onHover(member);
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          setHovered(false);
          onHover(null);
          document.body.style.cursor = "auto";
        }}
      >
        <circleGeometry args={[1.7, 64]} />
        <meshBasicMaterial map={texture} toneMapped={false} />
      </mesh>
    </group>
  );
}

/* =========================
   Galaxy layout
   ========================= */

function TeamGalaxy({
  members,
  onHover,
  spreadY = 8,
  offsetY = 0,
}: {
  members: TeamMember[];
  onHover: (m: TeamMember | null) => void;
  spreadY?: number;
  offsetY?: number;
}) {
  const positions = useMemo(() => {
    const goldenRatio = (1 + Math.sqrt(5)) / 2;
    return members.map((_, i) => {
      const y = 1 - (i / Math.max(members.length - 1, 1)) * 2;
      const radiusAtY = Math.sqrt(Math.max(1 - y * y, 0.0001));
      const theta = (2 * Math.PI * i) / goldenRatio;
      const layerRadius = 11 + (i % 3) * 2.2;
      return [
        Math.cos(theta) * radiusAtY * layerRadius,
        y * spreadY + offsetY,
        Math.sin(theta) * radiusAtY * layerRadius,
      ] as [number, number, number];
    });
  }, [members, spreadY, offsetY]);


  return (
    <>
      {members.map((m, i) => (
        <FloatingCard
          key={m.id}
          member={m}
          position={positions[i]!}
          onHover={onHover}
        />
      ))}
    </>
  );
}

/* =========================
   Public component
   ========================= */

export default function TeamGalaxyGallery({
  members = TEAM_MEMBERS,
  className,
  variant = "framed",
  interactiveOnTouch = false,
  spreadY = 8,
  offsetY = 0,
  showLabel = true,
}: {
  members?: TeamMember[];
  className?: string;
  variant?: "framed" | "background";
  interactiveOnTouch?: boolean | undefined;
  spreadY?: number;
  offsetY?: number;
  showLabel?: boolean | undefined;
}) {
  const isBackground = variant === "background";
  const [hovered, setHovered] = useState<TeamMember | null>(null);
  const [isTouch, setIsTouch] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(hover: none), (pointer: coarse)");
    const update = () => setIsTouch(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const disableTouch = isTouch && !interactiveOnTouch;

  return (
    <div
      className={`relative w-full overflow-hidden ${
        isBackground ? "h-full min-h-0" : "h-[560px] border-2 border-border bg-[#0b0b0d]"
      } ${className ?? ""}`}
      style={disableTouch ? { touchAction: "pan-y" } : undefined}
    >
      <Canvas
        camera={{ position: [0, 0, 26], fov: 55 }}
        dpr={[1, 1.5]}
        gl={{ alpha: true }}
        style={{
          ...(isBackground ? { background: "transparent" } : {}),
          ...(disableTouch ? { pointerEvents: "none" as const, touchAction: "pan-y" } : {}),
        }}
      >
        <ambientLight intensity={1} />
        <Suspense fallback={null}>
          <Starfield />
          <TeamGalaxy members={members} onHover={setHovered} spreadY={spreadY} offsetY={offsetY} />
        </Suspense>
        <OrbitControls
          enablePan={false}
          enableZoom={false}
          enableRotate={!disableTouch}
          autoRotate
          autoRotateSpeed={0.6}
          minDistance={14}
          maxDistance={40}
          enableDamping
          dampingFactor={0.06}
        />
      </Canvas>


      {/* hover label */}
      {showLabel && (isBackground ? (
        <div className="pointer-events-none absolute bottom-4 left-1/2 max-w-[90%] -translate-x-1/2 text-center">
          <p className="text-xs text-foreground/70">
            {hovered ? `${hovered.name} · ${hovered.role}` : isTouch ? (interactiveOnTouch ? "Drag to spin" : "The people behind Summon") : "Drag to spin. Hover a face."}
          </p>
        </div>
      ) : (
        <div className="pointer-events-none absolute left-4 top-4 max-w-[70%]">
          <p className="font-pixel text-xs uppercase tracking-[0.16em] text-accent">The people behind Summon</p>
          <p className="mt-1 text-sm text-white/80">
            {hovered ? `${hovered.name} · ${hovered.role}` : "Drag to spin. Hover a face."}
          </p>
        </div>
      ))}

    </div>
  );
}
