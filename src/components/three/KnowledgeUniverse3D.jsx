import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Compass, Layers, RotateCcw, Sparkles, ArrowRight } from 'lucide-react';

/**
 * Interactive 3D Knowledge Universe powered by Three.js.
 * Renders Subjects as central 3D nodes and Topics as orbiting connected nodes,
 * with smooth camera focus transitions and a clean 2D fallback for mobile/reduced mode.
 */
export default function KnowledgeUniverse3D({
  subjects = [],
  doubts = [],
  height = 460,
  onSelectTopic,
  onSelectSubject,
  compact = false,
  reduced3D = false,
}) {
  const containerRef = useRef(null);
  const [selectedSubjectId, setSelectedSubjectId] = useState(null);
  const [hoveredNode, setHoveredNode] = useState(null);
  const [projectedLabels, setProjectedLabels] = useState([]);
  const [isMobileOrFallback, setIsMobileOrFallback] = useState(false);
  const [force2D, setForce2D] = useState(false);
  const focusTargetRef = useRef(new THREE.Vector3(0, 0, 0));
  const cameraDistanceRef = useRef(18);
  const selectedSubjectIdRef = useRef(null);
  const onSelectSubjectRef = useRef(onSelectSubject);
  const onSelectTopicRef = useRef(onSelectTopic);
  selectedSubjectIdRef.current = selectedSubjectId;
  onSelectSubjectRef.current = onSelectSubject;
  onSelectTopicRef.current = onSelectTopic;

  // Build subject + topic stats from live doubts
  const graphData = useMemo(() => {
    const countsByTopic = {};
    const countsBySubject = {};
    doubts.forEach((d) => {
      countsBySubject[d.subject] = (countsBySubject[d.subject] || 0) + 1;
      countsByTopic[d.topic] = (countsByTopic[d.topic] || 0) + 1;
    });

    const totalSubjects = Math.max(1, subjects.length);
    return subjects.map((subj, sIdx) => {
      const angle = (sIdx / totalSubjects) * Math.PI * 2;
      const radius = totalSubjects > 5 ? 6.2 : 5.2;
      const yOffset = Math.sin(sIdx * 1.6) * 1.4;
      const sx = Math.cos(angle) * radius;
      const sz = Math.sin(angle) * radius;

      const topics = (subj.topics || []).map((t, tIdx) => {
        const tCount = Math.max(1, subj.topics.length);
        const tAngle = angle + ((tIdx - (tCount - 1) / 2) * 0.72);
        const tRadius = 2.35 + (tIdx % 2) * 0.45;
        return {
          ...t,
          subjectId: subj.id,
          subjectName: subj.name,
          doubtCount: countsByTopic[t.name] || 0,
          position: [
            sx + Math.cos(tAngle) * tRadius,
            yOffset + Math.cos(tIdx * 1.9 + sIdx) * 1.05,
            sz + Math.sin(tAngle) * tRadius,
          ],
        };
      });

      return {
        ...subj,
        doubtCount: countsBySubject[subj.name] || 0,
        position: [sx, yOffset, sz],
        topics,
      };
    });
  }, [subjects, doubts]);

  const selectedSubject = useMemo(
    () => graphData.find((s) => s.id === selectedSubjectId) || null,
    [graphData, selectedSubjectId]
  );

  useEffect(() => {
    const checkViewport = () => {
      const mobile = window.innerWidth < 768;
      setIsMobileOrFallback(mobile || reduced3D);
    };
    checkViewport();
    window.addEventListener('resize', checkViewport);
    return () => window.removeEventListener('resize', checkViewport);
  }, [reduced3D]);

  // Update camera target smoothly when user selects a subject
  useEffect(() => {
    if (selectedSubject) {
      focusTargetRef.current.set(...selectedSubject.position);
      cameraDistanceRef.current = 9.5;
    } else {
      focusTargetRef.current.set(0, 0, 0);
      cameraDistanceRef.current = compact ? 16.5 : 18.5;
    }
  }, [selectedSubject, compact]);

  useEffect(() => {
    if (isMobileOrFallback || force2D) return undefined;
    const container = containerRef.current;
    if (!container) return undefined;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
    } catch {
      setForce2D(true);
      return undefined;
    }

    const width = container.clientWidth || 600;
    const h = container.clientHeight || height;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, h);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(46, width / h, 0.1, 120);

    // Subtle ambient + directional + violet point lights
    scene.add(new THREE.AmbientLight(0xdbeafe, 0.85));
    const dirLight = new THREE.DirectionalLight(0xffffff, 1.1);
    dirLight.position.set(10, 14, 12);
    scene.add(dirLight);
    const violetLight = new THREE.PointLight(0x7c5cff, 2.2, 40);
    violetLight.position.set(0, 3, 4);
    scene.add(violetLight);

    // Background star dust particles (lightweight)
    const starCount = 180;
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i += 1) {
      starPositions[i * 3] = (Math.random() - 0.5) * 42;
      starPositions[i * 3 + 1] = (Math.random() - 0.5) * 26;
      starPositions[i * 3 + 2] = (Math.random() - 0.5) * 42;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    const starMat = new THREE.PointsMaterial({ color: 0x94a3b8, size: 0.09, transparent: true, opacity: 0.45 });
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    // Central core hub ring
    const coreGeo = new THREE.TorusGeometry(2.1, 0.025, 12, 64);
    const coreMat = new THREE.MeshBasicMaterial({ color: 0x7c5cff, transparent: true, opacity: 0.25 });
    const coreRing = new THREE.Mesh(coreGeo, coreMat);
    coreRing.rotation.x = Math.PI / 2.3;
    scene.add(coreRing);

    const interactiveMeshes = [];
    const nodeRecords = [];
    const disposables = [starGeo, starMat, coreGeo, coreMat];

    graphData.forEach((subj) => {
      const color = new THREE.Color(subj.color || '#7c5cff');
      const subjPos = new THREE.Vector3(...subj.position);

      // Subject Node
      const sGeo = new THREE.IcosahedronGeometry(0.62, 1);
      const sMat = new THREE.MeshStandardMaterial({
        color,
        emissive: color,
        emissiveIntensity: 0.35,
        roughness: 0.25,
        metalness: 0.35,
      });
      const sMesh = new THREE.Mesh(sGeo, sMat);
      sMesh.position.copy(subjPos);
      sMesh.userData = { kind: 'subject', item: subj };
      scene.add(sMesh);
      interactiveMeshes.push(sMesh);
      disposables.push(sGeo, sMat);

      // Orbital ring around subject
      const ringGeo = new THREE.RingGeometry(0.82, 0.87, 36);
      const ringMat = new THREE.MeshBasicMaterial({
        color,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.45,
      });
      const ringMesh = new THREE.Mesh(ringGeo, ringMat);
      ringMesh.position.copy(subjPos);
      ringMesh.rotation.x = Math.PI / 2.4;
      scene.add(ringMesh);
      disposables.push(ringGeo, ringMat);

      // Connection from origin hub to Subject
      const hubLineGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), subjPos]);
      const hubLineMat = new THREE.LineBasicMaterial({ color: 0x64748b, transparent: true, opacity: 0.2 });
      scene.add(new THREE.Line(hubLineGeo, hubLineMat));
      disposables.push(hubLineGeo, hubLineMat);

      nodeRecords.push({
        id: subj.id,
        kind: 'subject',
        label: subj.name,
        count: subj.doubtCount,
        color: subj.color,
        mesh: sMesh,
        ringMesh,
        item: subj,
      });

      // Topic Nodes
      subj.topics.forEach((topic) => {
        const tPos = new THREE.Vector3(...topic.position);
        const tScale = 0.25 + Math.min(0.16, topic.doubtCount * 0.04);
        const tGeo = new THREE.SphereGeometry(tScale, 20, 20);
        const tMat = new THREE.MeshStandardMaterial({
          color: 0xe2e8f0,
          emissive: color,
          emissiveIntensity: 0.42,
          roughness: 0.3,
          metalness: 0.2,
        });
        const tMesh = new THREE.Mesh(tGeo, tMat);
        tMesh.position.copy(tPos);
        tMesh.userData = { kind: 'topic', item: topic };
        scene.add(tMesh);
        interactiveMeshes.push(tMesh);
        disposables.push(tGeo, tMat);

        // Glowing connection line from Subject to Topic
        const lineGeo = new THREE.BufferGeometry().setFromPoints([subjPos, tPos]);
        const lineMat = new THREE.LineBasicMaterial({
          color,
          transparent: true,
          opacity: 0.55,
        });
        scene.add(new THREE.Line(lineGeo, lineMat));
        disposables.push(lineGeo, lineMat);

        nodeRecords.push({
          id: topic.id,
          kind: 'topic',
          label: topic.name,
          count: topic.doubtCount,
          color: subj.color,
          subjectId: subj.id,
          mesh: tMesh,
          item: topic,
        });
      });
    });

    // Orbit + Drag state
    let theta = 0.65;
    let phi = 1.05;
    let isDragging = false;
    let pointerDownPos = { x: 0, y: 0 };
    let lastPointer = { x: 0, y: 0 };
    const currentLookAt = new THREE.Vector3(0, 0, 0);
    let currentDist = cameraDistanceRef.current;
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();

    const onPointerDown = (e) => {
      isDragging = true;
      pointerDownPos = { x: e.clientX, y: e.clientY };
      lastPointer = { x: e.clientX, y: e.clientY };
    };

    const onPointerMove = (e) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      if (isDragging) {
        const dx = e.clientX - lastPointer.x;
        const dy = e.clientY - lastPointer.y;
        theta -= dx * 0.007;
        phi = Math.max(0.35, Math.min(Math.PI - 0.35, phi - dy * 0.007));
        lastPointer = { x: e.clientX, y: e.clientY };
        return;
      }

      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(interactiveMeshes, false);
      if (hits.length > 0) {
        renderer.domElement.style.cursor = 'pointer';
        const data = hits[0].object.userData;
        setHoveredNode({
          kind: data.kind,
          name: data.item.name,
          doubtCount: data.item.doubtCount,
          subjectName: data.kind === 'topic' ? data.item.subjectName : null,
        });
      } else {
        renderer.domElement.style.cursor = 'grab';
        setHoveredNode(null);
      }
    };

    const onPointerUp = (e) => {
      const moved = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      isDragging = false;
      if (moved < 6) {
        const rect = renderer.domElement.getBoundingClientRect();
        pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointerNdc, camera);
        const hits = raycaster.intersectObjects(interactiveMeshes, false);
        if (hits.length > 0) {
          const { kind, item } = hits[0].object.userData;
          if (kind === 'subject') {
            setSelectedSubjectId((prev) => (prev === item.id ? null : item.id));
            if (onSelectSubjectRef.current) onSelectSubjectRef.current(item);
          } else if (kind === 'topic') {
            setSelectedSubjectId(item.subjectId);
            if (onSelectTopicRef.current) onSelectTopicRef.current(item);
          }
        }
      }
    };

    const domEl = renderer.domElement;
    domEl.style.cursor = 'grab';
    domEl.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    const resizeObserver = new ResizeObserver(() => {
      if (!container) return;
      const w = container.clientWidth || 600;
      const nh = container.clientHeight || height;
      camera.aspect = w / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(w, nh);
    });
    resizeObserver.observe(container);

    let frameId;
    let tick = 0;
    const tempVec = new THREE.Vector3();

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      tick += 0.01;

      if (!isDragging) {
        theta += 0.0018;
      }

      // Smooth camera transition toward target
      currentLookAt.lerp(focusTargetRef.current, 0.07);
      currentDist += (cameraDistanceRef.current - currentDist) * 0.07;

      camera.position.x = currentLookAt.x + currentDist * Math.sin(phi) * Math.cos(theta);
      camera.position.y = currentLookAt.y + currentDist * Math.cos(phi);
      camera.position.z = currentLookAt.z + currentDist * Math.sin(phi) * Math.sin(theta);
      camera.lookAt(currentLookAt);

      coreRing.rotation.z = tick * 0.35;
      stars.rotation.y = tick * 0.04;

      nodeRecords.forEach((rec, idx) => {
        if (rec.kind === 'subject') {
          rec.mesh.rotation.y = tick * 0.6 + idx;
          rec.mesh.rotation.x = Math.sin(tick * 0.5 + idx) * 0.25;
          rec.ringMesh.rotation.z = -tick * 0.5;
        }
      });

      renderer.render(scene, camera);

      // Update projected 2D labels every 2nd frame for smooth UI without excessive React churn
      if (Math.round(tick * 100) % 2 === 0) {
        const cw = container.clientWidth || width;
        const ch = container.clientHeight || h;
        const labels = [];

        nodeRecords.forEach((rec) => {
          const activeSubj = selectedSubjectIdRef.current;
          const showTopic =
            rec.kind === 'subject' ||
            (activeSubj && rec.subjectId === activeSubj);
          if (!showTopic) return;

          tempVec.copy(rec.mesh.position).project(camera);
          if (tempVec.z > 1) return;
          const x = (tempVec.x * 0.5 + 0.5) * cw;
          const y = (-tempVec.y * 0.5 + 0.5) * ch;
          if (x < -40 || x > cw + 40 || y < -20 || y > ch + 20) return;

          labels.push({
            id: rec.id,
            kind: rec.kind,
            label: rec.label,
            count: rec.count,
            color: rec.color,
            x,
            y,
            item: rec.item,
          });
        });
        setProjectedLabels(labels);
      }
    };

    animate();

    return () => {
      cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      domEl.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      disposables.forEach((d) => d.dispose && d.dispose());
      renderer.dispose();
    };
  }, [graphData, isMobileOrFallback, force2D, height]);

  const handleResetView = () => {
    setSelectedSubjectId(null);
  };

  // Lightweight 2D Constellation Fallback for mobile or reduced-motion/accessible toggle
  if (isMobileOrFallback || force2D) {
    return (
      <div className="card-depth" style={{ padding: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14, flexWrap: 'wrap', gap: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Compass size={18} color="var(--accent-primary)" />
            <strong style={{ fontSize: '0.95rem' }}>Knowledge Universe Map</strong>
            <span className="badge badge-neutral">2D Fast View</span>
          </div>
          {!isMobileOrFallback && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => setForce2D(false)}>
              Switch to 3D View
            </button>
          )}
        </div>

        <div className="grid-2" style={{ gap: 12 }}>
          {graphData.map((subj) => (
            <div
              key={subj.id}
              className="card"
              style={{ padding: 14, borderColor: selectedSubjectId === subj.id ? subj.color : undefined }}
            >
              <div
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer', marginBottom: 10 }}
                onClick={() => {
                  setSelectedSubjectId(subj.id);
                  if (onSelectSubject) onSelectSubject(subj);
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ width: 10, height: 10, borderRadius: '50%', background: subj.color }} />
                  <strong style={{ fontSize: '0.9rem' }}>{subj.name}</strong>
                </div>
                <span className="badge badge-neutral">{subj.doubtCount} doubts</span>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {subj.topics.map((topic) => (
                  <button
                    key={topic.id}
                    type="button"
                    className="badge badge-violet"
                    style={{ cursor: 'pointer' }}
                    onClick={() => onSelectTopic && onSelectTopic(topic)}
                  >
                    {topic.name} ({topic.doubtCount})
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div
      className="card-depth"
      style={{
        position: 'relative',
        padding: 0,
        overflow: 'hidden',
        height,
        background:
          'radial-gradient(circle at 50% 45%, rgba(124, 92, 255, 0.14), rgba(7, 11, 23, 0.96) 72%)',
      }}
    >
      {/* 3D Canvas Mount */}
      <div ref={containerRef} style={{ width: '100%', height: '100%' }} />

      {/* Projected Interactive Node Labels */}
      <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden' }}>
        {projectedLabels.map((lbl) => (
          <button
            key={lbl.id}
            type="button"
            onClick={() => {
              if (lbl.kind === 'subject') {
                setSelectedSubjectId((prev) => (prev === lbl.id ? null : lbl.id));
                if (onSelectSubject) onSelectSubject(lbl.item);
              } else if (onSelectTopic) {
                onSelectTopic(lbl.item);
              }
            }}
            style={{
              position: 'absolute',
              left: lbl.x,
              top: lbl.y + (lbl.kind === 'subject' ? 24 : 16),
              transform: 'translate(-50%, -50%)',
              pointerEvents: 'auto',
              cursor: 'pointer',
              background: lbl.kind === 'subject' ? 'rgba(13, 19, 38, 0.86)' : 'rgba(19, 27, 53, 0.88)',
              border: `1px solid ${lbl.kind === 'subject' ? lbl.color : 'rgba(148,163,184,0.28)'}`,
              color: '#f1f5f9',
              padding: lbl.kind === 'subject' ? '3px 9px' : '2px 7px',
              borderRadius: 999,
              fontSize: lbl.kind === 'subject' ? '0.74rem' : '0.68rem',
              fontWeight: lbl.kind === 'subject' ? 600 : 500,
              whiteSpace: 'nowrap',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              backdropFilter: 'blur(6px)',
            }}
          >
            <span>{lbl.label}</span>
            <span style={{ color: '#94a3b8', fontSize: '0.68rem' }}>{lbl.count}</span>
          </button>
        ))}
      </div>

      {/* Top HUD */}
      <div
        style={{
          position: 'absolute',
          top: 14,
          left: 14,
          right: 14,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          pointerEvents: 'none',
          gap: 10,
        }}
      >
        <div
          className="glass-panel"
          style={{
            padding: '6px 12px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            pointerEvents: 'auto',
            fontSize: '0.78rem',
            color: '#e2e8f0',
            background: 'rgba(13, 19, 38, 0.78)',
          }}
        >
          <Sparkles size={14} color="#9b82ff" />
          <span>Drag to orbit · Click any subject node to explore topics</span>
        </div>

        <div style={{ display: 'flex', gap: 8, pointerEvents: 'auto' }}>
          {selectedSubject && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              style={{ background: 'rgba(13,19,38,0.85)', color: '#f1f5f9', borderColor: 'rgba(148,163,184,0.28)' }}
              onClick={handleResetView}
            >
              <RotateCcw size={13} /> Reset Camera
            </button>
          )}
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            style={{ background: 'rgba(13,19,38,0.85)', color: '#f1f5f9', borderColor: 'rgba(148,163,184,0.28)' }}
            onClick={() => setForce2D(true)}
          >
            2D View
          </button>
        </div>
      </div>

      {/* Hover Tooltip */}
      {hoveredNode && (
        <div
          style={{
            position: 'absolute',
            bottom: 14,
            left: 14,
            padding: '8px 12px',
            borderRadius: 10,
            background: 'rgba(13, 19, 38, 0.9)',
            border: '1px solid rgba(124, 92, 255, 0.4)',
            color: '#f1f5f9',
            fontSize: '0.8rem',
            pointerEvents: 'none',
          }}
        >
          <strong>{hoveredNode.name}</strong>
          {hoveredNode.subjectName && (
            <span style={{ color: '#94a3b8' }}> · {hoveredNode.subjectName}</span>
          )}
          <div style={{ color: '#a5b4fc', fontSize: '0.74rem' }}>
            {hoveredNode.doubtCount} {hoveredNode.doubtCount === 1 ? 'doubt' : 'doubts'} logged
          </div>
        </div>
      )}

      {/* Selected Subject Drawer */}
      {selectedSubject && (
        <div
          style={{
            position: 'absolute',
            bottom: 14,
            right: 14,
            width: compact ? 250 : 290,
            padding: 14,
            borderRadius: 12,
            background: 'rgba(10, 16, 34, 0.92)',
            border: `1px solid ${selectedSubject.color}`,
            backdropFilter: 'blur(12px)',
            color: '#f1f5f9',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
              <Layers size={15} color={selectedSubject.color} />
              <strong style={{ fontSize: '0.9rem' }}>{selectedSubject.name}</strong>
            </div>
            <span style={{ fontSize: '0.74rem', color: '#94a3b8' }}>
              {selectedSubject.doubtCount} doubts
            </span>
          </div>
          <p style={{ fontSize: '0.76rem', color: '#94a3b8', marginBottom: 10 }}>
            {selectedSubject.description}
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {selectedSubject.topics.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => onSelectTopic && onSelectTopic(t)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '6px 9px',
                  borderRadius: 8,
                  border: '1px solid rgba(148,163,184,0.18)',
                  background: 'rgba(255,255,255,0.04)',
                  color: '#f1f5f9',
                  fontSize: '0.78rem',
                  cursor: 'pointer',
                }}
              >
                <span>{t.name}</span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, color: '#a5b4fc' }}>
                  {t.doubtCount} <ArrowRight size={12} />
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
