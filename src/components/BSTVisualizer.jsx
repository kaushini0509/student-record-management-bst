import React, { useMemo, useRef, useState, useEffect } from 'react';
import {
  ZoomIn,
  ZoomOut,
  Maximize2,
  RotateCcw,
  GitBranch,
  X,
  Search,
  Trash2,
  Sparkles,
  Snowflake,
  Unlock
} from 'lucide-react';

function getNodeRadius(usn) {
  const digits = String(usn).length;
  if (digits <= 3) return 28;
  if (digits <= 5) return 32;
  if (digits <= 7) return 38;
  return 44;
}

function getUsnFontSize(usn) {
  const digits = String(usn).length;
  if (digits <= 3) return 14;
  if (digits <= 5) return 13;
  if (digits <= 7) return 11.5;
  return 10.5;
}

export default function BSTVisualizer({
  layout,
  highlightedUsn,
  searchPath = [],
  lastInsertedUsn,
  rangeMatchUsns = [],
  traversalHighlightUsn = null,
  traversalVisitedOrder = {},
  hasActiveHighlight = false,
  onClearHighlights,
  onQuickSearch,
  onQuickDelete,
  onQuickFreeze,
  onQuickUnfreeze,
  frozenUsn = null
}) {
  const containerRef = useRef(null);
  const [zoom, setZoom] = useState(1);
  const [hoveredNode, setHoveredNode] = useState(null);
  const [selectedUsn, setSelectedUsn] = useState(null);
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef({ x: 0, y: 0, scrollLeft: 0, scrollTop: 0 });

  const searchPathSet = useMemo(() => new Set(searchPath), [searchPath]);
  const rangeMatchSet = useMemo(() => new Set(rangeMatchUsns), [rangeMatchUsns]);

  const searchEdgeSet = useMemo(() => {
    const set = new Set();
    for (let i = 0; i < searchPath.length - 1; i++) {
      set.add(`${searchPath[i]}->${searchPath[i + 1]}`);
    }
    return set;
  }, [searchPath]);

  const selectedNode = useMemo(
    () => layout.nodes.find((n) => n.usn === selectedUsn) || null,
    [layout.nodes, selectedUsn]
  );

  // If the selected node gets deleted, close the inspector cleanly
  useEffect(() => {
    if (selectedUsn !== null && !layout.nodes.some((n) => n.usn === selectedUsn)) {
      setSelectedUsn(null);
    }
  }, [layout.nodes, selectedUsn]);

  // Fit tree to viewport width/height when requested or when tree transitions from empty to 1 node
  const fitToView = () => {
    const el = containerRef.current;
    if (!el || layout.nodes.length === 0) {
      setZoom(1);
      return;
    }
    const availW = el.clientWidth - 28;
    const availH = el.clientHeight - 28;
    const scaleX = availW / layout.width;
    const scaleY = availH / layout.height;
    const nextZoom = Math.min(1.15, Math.max(0.4, Number(Math.min(scaleX, scaleY).toFixed(2))));
    setZoom(nextZoom);

    requestAnimationFrame(() => {
      if (containerRef.current) {
        containerRef.current.scrollLeft = Math.max(
          0,
          (layout.width * nextZoom - containerRef.current.clientWidth) / 2
        );
        containerRef.current.scrollTop = 0;
      }
    });
  };

  // Auto-center scroll horizontally whenever nodes count changes cleanly
  useEffect(() => {
    const el = containerRef.current;
    if (!el || layout.nodes.length === 0) return;
    if (layout.nodes.length === 1) {
      setZoom(1);
    }
    const targetLeft = Math.max(0, (layout.width * zoom - el.clientWidth) / 2);
    if (el.scrollWidth > el.clientWidth && layout.nodes.length <= 3) {
      el.scrollLeft = targetLeft;
    }
  }, [layout.nodes.length, layout.width]);

  const handleZoomIn = () => setZoom((z) => Math.min(2.2, Number((z + 0.15).toFixed(2))));
  const handleZoomOut = () => setZoom((z) => Math.max(0.35, Number((z - 0.15).toFixed(2))));
  const handleResetZoom = () => setZoom(1);

  const handleMouseDown = (e) => {
    // Only initiate pan when dragging the canvas background (not nodes/buttons)
    if (e.target.closest('[data-bst-node="true"]')) return;
    const el = containerRef.current;
    if (!el) return;
    setIsDragging(true);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      scrollLeft: el.scrollLeft,
      scrollTop: el.scrollTop
    };
  };

  const handleMouseMove = (e) => {
    const el = containerRef.current;
    if (hoveredNode && el) {
      const rect = el.getBoundingClientRect();
      setTooltipPos({
        x: Math.min(rect.width - 210, Math.max(12, e.clientX - rect.left + 14)),
        y: Math.min(rect.height - 125, Math.max(12, e.clientY - rect.top - 10))
      });
    }
    if (!isDragging || !el) return;
    e.preventDefault();
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    el.scrollLeft = dragStartRef.current.scrollLeft - dx;
    el.scrollTop = dragStartRef.current.scrollTop - dy;
  };

  const handleMouseUp = () => setIsDragging(false);

  const handleNodeMouseEnter = (node, e) => {
    setHoveredNode(node);
    const el = containerRef.current;
    if (el) {
      const rect = el.getBoundingClientRect();
      setTooltipPos({
        x: Math.min(rect.width - 210, Math.max(12, e.clientX - rect.left + 14)),
        y: Math.min(rect.height - 125, Math.max(12, e.clientY - rect.top - 10))
      });
    }
  };

  return (
    <section
      id="bst-visualization"
      className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden"
    >
      {/* Header & Controls */}
      <div className="px-5 py-4 bg-gradient-to-r from-[#0B192C] to-[#132B4E] text-white flex flex-wrap lg:flex-nowrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-blue-500/20 border border-blue-400/30 flex items-center justify-center shrink-0">
            <GitBranch className="w-5 h-5 text-blue-300" />
          </div>
          <div className="min-w-0">
            <h2 className="text-base font-bold tracking-tight">
              Dynamic Binary Search Tree Visualization
            </h2>
            <p className="text-xs text-slate-300 truncate">
              Live SVG from active BST • Drag to pan • Hover or click nodes
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap shrink-0">
          {hasActiveHighlight && (
            <button
              type="button"
              onClick={onClearHighlights}
              className="px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-medium text-blue-100 border border-white/15 transition flex items-center gap-1 cursor-pointer"
              title="Clear highlights"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Clear Highlights
            </button>
          )}
          <div className="flex items-center bg-white/10 rounded-lg p-0.5 border border-white/15">
            <button
              type="button"
              onClick={handleZoomOut}
              disabled={layout.nodes.length === 0}
              className="p-1.5 rounded-md hover:bg-white/15 disabled:opacity-55 transition cursor-pointer"
              title="Zoom Out"
              aria-label="Zoom Out"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="px-2 text-xs font-mono font-semibold tabular-nums min-w-[46px] text-center">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={handleZoomIn}
              disabled={layout.nodes.length === 0}
              className="p-1.5 rounded-md hover:bg-white/15 disabled:opacity-55 transition cursor-pointer"
              title="Zoom In"
              aria-label="Zoom In"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>
          <button
            type="button"
            onClick={fitToView}
            disabled={layout.nodes.length === 0}
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 disabled:opacity-55 transition cursor-pointer"
            title="Fit Tree to View"
            aria-label="Fit Tree to View"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={handleResetZoom}
            disabled={layout.nodes.length === 0}
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 disabled:opacity-55 transition cursor-pointer"
            title="Reset Zoom (100%)"
            aria-label="Reset Zoom"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Legend Strip */}
      <div className="px-5 py-2.5 bg-slate-50 border-b border-slate-200/80 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[11px] font-medium text-slate-600">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-[#0B192C] ring-2 ring-amber-400" />
          Root Node
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-white border-2 border-[#1A3761]" />
          Student Node
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-blue-600 ring-2 ring-blue-300" />
          Searched / Found
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-sky-100 border-2 border-sky-500" />
          Range Match
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-emerald-600 ring-2 ring-emerald-300" />
          Traversal Active
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full bg-cyan-100 border-2 border-dashed border-cyan-600" />
          Frozen (No Insert)
        </span>
        <span className="ml-auto hidden sm:inline-flex items-center gap-2 text-slate-500 font-mono text-[10px]">
          <span className="px-1.5 py-0.5 rounded bg-slate-200/80 text-slate-700 font-semibold">L</span>
          Left (&lt; parent)
          <span className="px-1.5 py-0.5 rounded bg-slate-200/80 text-slate-700 font-semibold">R</span>
          Right (&gt; parent)
        </span>
      </div>

      {/* Interactive SVG Viewport */}
      <div className="relative">
        <div
          ref={containerRef}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={() => {
            handleMouseUp();
            setHoveredNode(null);
          }}
          className={`relative h-[430px] sm:h-[470px] w-full overflow-auto dot-grid-bg bg-[#F8FAFE] ${
            layout.nodes.length > 0 ? (isDragging ? 'cursor-grabbing' : 'cursor-grab') : ''
          }`}
        >
          {layout.nodes.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center px-6 py-12 select-none">
              <div className="relative mb-5">
                <div className="w-20 h-20 rounded-2xl bg-[#0B192C]/5 border-2 border-dashed border-[#1A3761]/30 flex items-center justify-center">
                  <GitBranch className="w-9 h-9 text-[#1A3761]/45" />
                </div>
                <span className="absolute -bottom-2 -right-2 px-2 py-0.5 rounded-full bg-[#0B192C] text-white text-[10px] font-mono font-semibold shadow-sm">
                  root = null
                </span>
              </div>
              <h3 className="text-lg font-bold text-[#0B192C]">
                The Binary Search Tree is Empty
              </h3>
              <p className="mt-1.5 text-sm text-slate-500 max-w-md leading-relaxed">
                No student records are loaded. Enter a student&apos;s USN, name, and CGPA in the{' '}
                <span className="font-semibold text-[#1A3761]">Insert Student</span> panel to
                dynamically allocate the root node and construct the tree.
              </p>
              <div className="mt-5 inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs text-slate-600 shadow-xs">
                <span className="font-mono font-semibold text-blue-700">BST Rule:</span>
                <span>Left Child USN &lt; Parent USN &lt; Right Child USN</span>
              </div>
            </div>
          ) : (
            <div
              className="flex items-start justify-center min-w-full min-h-full"
              style={{
                width: Math.max(layout.width * zoom, 100),
                height: Math.max(layout.height * zoom, 420)
              }}
            >
              <svg
                width={layout.width * zoom}
                height={layout.height * zoom}
                viewBox={`0 0 ${layout.width} ${layout.height}`}
                className="block select-none shrink-0"
                role="img"
                aria-label="Dynamic Binary Search Tree Visualization"
              >
                <defs>
                  <filter id="nodeShadow" x="-30%" y="-30%" width="160%" height="160%">
                    <feDropShadow dx="0" dy="4" stdDeviation="5" floodColor="#0B192C" floodOpacity="0.14" />
                  </filter>
                  <filter id="glowBlue" x="-50%" y="-50%" width="200%" height="200%">
                    <feDropShadow dx="0" dy="0" stdDeviation="6" floodColor="#2563EB" floodOpacity="0.45" />
                  </filter>
                  <filter id="glowEmerald" x="-50%" y="-50%" width="200%" height="200%">
                    <feDropShadow dx="0" dy="0" stdDeviation="6" floodColor="#059669" floodOpacity="0.5" />
                  </filter>
                  <filter id="glowCyan" x="-50%" y="-50%" width="200%" height="200%">
                    <feDropShadow dx="0" dy="0" stdDeviation="5" floodColor="#0891B2" floodOpacity="0.45" />
                  </filter>
                </defs>

                {/* Edges */}
                <g aria-label="BST Edges">
                  {layout.edges.map((edge) => {
                    const isSearchEdge = searchEdgeSet.has(`${edge.fromUsn}->${edge.toUsn}`);
                    const midY = (edge.y1 + edge.y2) / 2;
                    const pathData = `M ${edge.x1} ${edge.y1} C ${edge.x1} ${midY}, ${edge.x2} ${midY}, ${edge.x2} ${edge.y2}`;
                    const labelX = (edge.x1 + edge.x2) / 2 + (edge.side === 'L' ? -9 : 9);
                    const labelY = midY - 2;

                    return (
                      <g key={edge.id}>
                        <path
                          d={pathData}
                          fill="none"
                          className="bst-edge-path"
                          stroke={isSearchEdge ? '#2563EB' : '#94A8C4'}
                          strokeWidth={isSearchEdge ? 3.2 : 2}
                          strokeLinecap="round"
                          opacity={isSearchEdge ? 1 : 0.85}
                        />
                        <circle
                          cx={labelX}
                          cy={labelY}
                          r={8.5}
                          fill={isSearchEdge ? '#2563EB' : '#EFF4FB'}
                          stroke={isSearchEdge ? '#1D4ED8' : '#CBD5E1'}
                          strokeWidth={1}
                        />
                        <text
                          x={labelX}
                          y={labelY + 3.2}
                          textAnchor="middle"
                          fontSize="9"
                          fontWeight="700"
                          fontFamily="JetBrains Mono, monospace"
                          fill={isSearchEdge ? '#FFFFFF' : '#475569'}
                        >
                          {edge.side}
                        </text>
                      </g>
                    );
                  })}
                </g>

                {/* Nodes */}
                <g aria-label="BST Nodes">
                  {layout.nodes.map((node) => {
                    const r = getNodeRadius(node.usn);
                    const isSearched = highlightedUsn === node.usn;
                    const isOnSearchPath = searchPathSet.has(node.usn) && !isSearched;
                    const isRangeMatch = rangeMatchSet.has(node.usn);
                    const isTraversalActive = traversalHighlightUsn === node.usn;
                    const visitOrder = traversalVisitedOrder[node.usn];
                    const isNewlyInserted = lastInsertedUsn === node.usn;
                    const isSelected = selectedUsn === node.usn;

                    // Compute node palette by priority
                    let fill = '#FFFFFF';
                    let stroke = '#1A3761';
                    let strokeWidth = 2.5;
                    let textColor = '#0B192C';
                    let filter = 'url(#nodeShadow)';

                    if (node.isRoot) {
                      fill = '#0B192C';
                      stroke = '#F59E0B';
                      strokeWidth = 3.2;
                      textColor = '#FFFFFF';
                    }
                    if (node.isFrozen) {
                      fill = node.isRoot ? '#083344' : '#ECFEFF';
                      stroke = '#0891B2';
                      strokeWidth = 3.2;
                      textColor = node.isRoot ? '#ECFEFF' : '#164E63';
                      filter = 'url(#glowCyan)';
                    }
                    if (isRangeMatch) {
                      fill = node.isRoot ? '#0C4A6E' : '#E0F2FE';
                      stroke = '#0284C7';
                      strokeWidth = 3;
                      textColor = node.isRoot ? '#FFFFFF' : '#0C4A6E';
                    }
                    if (isOnSearchPath) {
                      stroke = '#3B82F6';
                      strokeWidth = 3;
                    }
                    if (isSearched) {
                      fill = '#2563EB';
                      stroke = '#93C5FD';
                      strokeWidth = 3.5;
                      textColor = '#FFFFFF';
                      filter = 'url(#glowBlue)';
                    }
                    if (isTraversalActive) {
                      fill = '#059669';
                      stroke = '#6EE7B7';
                      strokeWidth = 3.5;
                      textColor = '#FFFFFF';
                      filter = 'url(#glowEmerald)';
                    }

                    const shouldPulse = isSearched || isTraversalActive || isNewlyInserted;

                    return (
                      <g
                        key={node.nodeId}
                        data-bst-node="true"
                        className="bst-node-group cursor-pointer"
                        style={{ transform: `translate(${node.x}px, ${node.y}px)` }}
                        onMouseEnter={(e) => handleNodeMouseEnter(node, e)}
                        onMouseLeave={() => setHoveredNode(null)}
                        onClick={() => setSelectedUsn((prev) => (prev === node.usn ? null : node.usn))}
                      >
                        <g className={isNewlyInserted ? 'bst-node-enter' : ''}>
                          {/* Animated pulse ring for active states */}
                          {shouldPulse && (
                            <circle
                              r={r + 4}
                              fill="none"
                              stroke={
                                isTraversalActive
                                  ? '#10B981'
                                  : isSearched
                                  ? '#3B82F6'
                                  : '#60A5FA'
                              }
                              strokeWidth={2.5}
                              className="bst-pulse-ring"
                            />
                          )}

                          {/* Selection ring */}
                          {isSelected && (
                            <circle
                              r={r + 6}
                              fill="none"
                              stroke="#0B192C"
                              strokeWidth={1.8}
                              strokeDasharray="4 3"
                            />
                          )}

                          {/* Frozen outer dashed lock ring */}
                          {node.isFrozen && (
                            <circle
                              r={r + 5}
                              fill="none"
                              stroke="#06B6D4"
                              strokeWidth={2}
                              strokeDasharray="5 3"
                            />
                          )}

                          {/* Main Node Circle */}
                          <circle
                            r={r}
                            fill={fill}
                            stroke={stroke}
                            strokeWidth={strokeWidth}
                            filter={filter}
                          />

                          {/* Root badge above root node */}
                          {node.isRoot && (
                            <g transform={`translate(0, ${-r - 13})`}>
                              <rect
                                x={-22}
                                y={-9}
                                width={44}
                                height={16}
                                rx={8}
                                fill="#F59E0B"
                                stroke="#FFFFFF"
                                strokeWidth={1.5}
                              />
                              <text
                                y={2.5}
                                textAnchor="middle"
                                fontSize="8.5"
                                fontWeight="800"
                                fontFamily="JetBrains Mono, monospace"
                                fill="#0B192C"
                              >
                                ROOT
                              </text>
                            </g>
                          )}

                          {/* Frozen badge (above if non-root, below if root so badges never collide) */}
                          {node.isFrozen && (
                            <g transform={`translate(0, ${node.isRoot ? r + 29 : -r - 14})`}>
                              <rect
                                x={-28}
                                y={-8.5}
                                width={56}
                                height={16}
                                rx={8}
                                fill="#0891B2"
                                stroke="#FFFFFF"
                                strokeWidth={1.5}
                              />
                              <text
                                y={2.8}
                                textAnchor="middle"
                                fontSize="8"
                                fontWeight="800"
                                fontFamily="JetBrains Mono, monospace"
                                fill="#FFFFFF"
                              >
                                FROZEN
                              </text>
                            </g>
                          )}

                          {/* Traversal step badge */}
                          {visitOrder !== undefined && (
                            <g transform={`translate(${r - 3}, ${-r + 3})`}>
                              <circle
                                r={10}
                                fill={isTraversalActive ? '#0B192C' : '#059669'}
                                stroke="#FFFFFF"
                                strokeWidth={1.5}
                              />
                              <text
                                y={3.5}
                                textAnchor="middle"
                                fontSize="9.5"
                                fontWeight="700"
                                fontFamily="JetBrains Mono, monospace"
                                fill="#FFFFFF"
                              >
                                {visitOrder}
                              </text>
                            </g>
                          )}

                          {/* USN Label */}
                          <text
                            y={5}
                            textAnchor="middle"
                            fontSize={getUsnFontSize(node.usn)}
                            fontWeight="700"
                            fontFamily="JetBrains Mono, monospace"
                            fill={textColor}
                          >
                            {node.usn}
                          </text>

                          {/* Subtle name micro-label below node with halo so edges never obscure text */}
                          <text
                            y={r + 15}
                            textAnchor="middle"
                            fontSize="9.5"
                            fontWeight="600"
                            fontFamily="Inter, sans-serif"
                            fill="#334155"
                            stroke="#F8FAFE"
                            strokeWidth={4}
                            strokeLinejoin="round"
                            paintOrder="stroke"
                          >
                            {node.name.length > 12 ? `${node.name.slice(0, 11)}…` : node.name}
                          </text>
                        </g>
                      </g>
                    );
                  })}
                </g>
              </svg>
            </div>
          )}
        </div>

        {/* Hover Tooltip */}
        {hoveredNode && hoveredNode.usn !== selectedUsn && (
          <div
            className="pointer-events-none absolute z-20 w-52 rounded-xl bg-[#0B192C]/95 backdrop-blur-sm text-white p-3 shadow-xl border border-white/10 text-xs"
            style={{ left: tooltipPos.x, top: tooltipPos.y }}
          >
            <div className="flex items-center justify-between gap-2 pb-1.5 mb-1.5 border-b border-white/15">
              <span className="font-mono font-bold text-blue-300">
                USN {hoveredNode.usn}
              </span>
              <span className="px-1.5 py-0.5 rounded bg-white/10 text-[10px] font-semibold">
                {hoveredNode.role}
              </span>
            </div>
            <p className="font-semibold text-white truncate">{hoveredNode.name}</p>
            <div className="mt-1.5 flex items-center justify-between text-slate-300">
              <span>CGPA</span>
              <span className="font-mono font-bold text-white tabular-nums">
                {hoveredNode.cgpa.toFixed(2)}
              </span>
            </div>
            <div className="mt-1 flex items-center justify-between text-slate-400 text-[11px] font-mono">
              <span>L: {hoveredNode.leftUsn ?? 'null'}</span>
              <span>R: {hoveredNode.rightUsn ?? 'null'}</span>
            </div>
            {hoveredNode.isFrozen && (
              <div className="mt-1.5 px-2 py-1 rounded bg-cyan-500/20 border border-cyan-400/40 text-cyan-200 text-[10px] font-semibold">
                Frozen — further insertions blocked
              </div>
            )}
          </div>
        )}

        {/* Click-to-Pin Node Inspector */}
        {selectedNode && (
          <div className="absolute right-3 top-3 z-30 w-64 rounded-xl bg-white/95 backdrop-blur-md shadow-xl border border-slate-200 p-4 text-xs bst-panel-fade">
            <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-slate-100">
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="font-mono text-sm font-bold text-[#0B192C]">
                    USN {selectedNode.usn}
                  </span>
                  <span className="px-1.5 py-0.5 rounded-full bg-navy-900 text-white text-[10px] font-semibold">
                    {selectedNode.role}
                  </span>
                  {selectedNode.isFrozen && (
                    <span className="px-1.5 py-0.5 rounded-full bg-cyan-600 text-white text-[10px] font-semibold inline-flex items-center gap-0.5">
                      <Snowflake className="w-2.5 h-2.5" />
                      Frozen
                    </span>
                  )}
                </div>
                <p className="mt-0.5 font-semibold text-slate-700 break-words">
                  {selectedNode.name}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedUsn(null)}
                className="p-1 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700 cursor-pointer"
                aria-label="Close node inspector"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 my-3">
              <div className="rounded-lg bg-slate-50 border border-slate-100 p-2">
                <span className="block text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
                  CGPA
                </span>
                <span className="font-mono text-sm font-bold text-[#0B192C] tabular-nums">
                  {selectedNode.cgpa.toFixed(2)}
                </span>
              </div>
              <div className="rounded-lg bg-slate-50 border border-slate-100 p-2">
                <span className="block text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
                  Depth Level
                </span>
                <span className="font-mono text-sm font-bold text-[#0B192C] tabular-nums">
                  Level {selectedNode.depth}
                </span>
              </div>
              <div className="rounded-lg bg-slate-50 border border-slate-100 p-2">
                <span className="block text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
                  Left Child
                </span>
                <span className="font-mono font-semibold text-slate-700">
                  {selectedNode.leftUsn ?? 'null'}
                </span>
              </div>
              <div className="rounded-lg bg-slate-50 border border-slate-100 p-2">
                <span className="block text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
                  Right Child
                </span>
                <span className="font-mono font-semibold text-slate-700">
                  {selectedNode.rightUsn ?? 'null'}
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() =>
                  selectedNode.isFrozen
                    ? onQuickUnfreeze(selectedNode.usn)
                    : onQuickFreeze(selectedNode.usn)
                }
                disabled={!selectedNode.isFrozen && frozenUsn !== null && frozenUsn !== selectedNode.usn}
                title={
                  !selectedNode.isFrozen && frozenUsn !== null && frozenUsn !== selectedNode.usn
                    ? `Only 1 node can be frozen at a time (USN ${frozenUsn} is frozen)`
                    : selectedNode.isFrozen
                    ? 'Unfreeze this node to allow insertions again'
                    : 'Freeze this node to block further insertions'
                }
                className={`w-full py-1.5 px-2.5 rounded-lg font-semibold flex items-center justify-center gap-1 transition cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                  selectedNode.isFrozen
                    ? 'bg-cyan-600 hover:bg-cyan-700 text-white'
                    : 'bg-cyan-50 hover:bg-cyan-100 text-cyan-800 border border-cyan-200'
                }`}
              >
                {selectedNode.isFrozen ? (
                  <>
                    <Unlock className="w-3 h-3" />
                    Unfreeze Node
                  </>
                ) : (
                  <>
                    <Snowflake className="w-3 h-3" />
                    Freeze Node
                  </>
                )}
              </button>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => onQuickSearch(selectedNode.usn)}
                  className="flex-1 py-1.5 px-2.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 font-semibold flex items-center justify-center gap-1 transition cursor-pointer"
                >
                  <Search className="w-3 h-3" />
                  Search
                </button>
                <button
                  type="button"
                  onClick={() => onQuickDelete(selectedNode.usn)}
                  className="flex-1 py-1.5 px-2.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 font-semibold flex items-center justify-center gap-1 transition cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                  Delete
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
