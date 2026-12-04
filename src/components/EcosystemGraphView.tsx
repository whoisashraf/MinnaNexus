import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as d3 from 'd3';
import { Maximize2, RotateCcw, Search, ZoomIn, ZoomOut } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useEcosystem } from '../context/AuthContext';
import { apiFetch } from '../lib/api';
import { GraphEdge, GraphNode } from '../types/ecosystem';
import { EyebrowTag, PLAYFUL_EASE, PosterButton, StickerBadge } from './PosterPrimitives';

interface SimNode extends GraphNode, d3.SimulationNodeDatum {
  x?: number;
  y?: number;
}

interface SimLink extends d3.SimulationLinkDatum<SimNode> {
  relationship: string;
}

const NODE_COLORS: Record<GraphNode['kind'], string> = {
  community: '#d5a236',
  project: '#445ee9',
  person: '#25221c',
  technology: '#e85d4a',
  interest: '#6b6559',
};

const NODE_RADII: Record<GraphNode['kind'], number> = {
  community: 16,
  project: 13,
  person: 10,
  technology: 8,
  interest: 7,
};

export const EcosystemGraphView: React.FC = () => {
  const { setSelectedCommunityId, setSelectedProjectId, setSelectedPersonId, setActiveTab } =
    useEcosystem();

  const [graphData, setGraphData] = useState<{ nodes: GraphNode[]; edges: GraphEdge[] } | null>(
    null
  );
  const [loading, setLoading] = useState(true);
  const [kindFilter, setKindFilter] = useState<'all' | GraphNode['kind']>('all');
  const [search, setSearch] = useState('');
  const [selectedNode, setSelectedNode] = useState<GraphNode | null>(null);
  const reduced = useReducedMotion();

  const svgRef = useRef<SVGSVGElement | null>(null);
  const zoomBehaviorRef = useRef<d3.ZoomBehavior<SVGSVGElement, unknown> | null>(null);

  useEffect(() => {
    let mounted = true;
    apiFetch<{ nodes: GraphNode[]; edges: GraphEdge[] }>('/api/graph')
      .then((data) => {
        if (mounted) {
          setGraphData(data);
          setLoading(false);
        }
      })
      .catch(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const filteredGraph = useMemo(() => {
    if (!graphData) return { nodes: [], edges: [] };
    const q = search.trim().toLowerCase();

    const visibleNodes = graphData.nodes.filter((n) => {
      if (kindFilter !== 'all' && n.kind !== kindFilter) return false;
      return true;
    });
    const visibleIds = new Set(visibleNodes.map((n) => n.id));
    const visibleEdges = graphData.edges.filter(
      (e) => visibleIds.has(e.source) && visibleIds.has(e.target)
    );

    return { nodes: visibleNodes, edges: visibleEdges, query: q };
  }, [graphData, kindFilter, search]);

  useEffect(() => {
    const svgEl = svgRef.current;
    if (!svgEl || filteredGraph.nodes.length === 0) return;

    const width = svgEl.clientWidth || 900;
    const height = 560;

    const svg = d3.select(svgEl);
    svg.selectAll('*').remove();

    const container = svg.append('g');

    const zoomBehavior = d3
      .zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.35, 3])
      .on('zoom', (event) => {
        container.attr('transform', event.transform.toString());
      });

    zoomBehaviorRef.current = zoomBehavior;
    svg.call(zoomBehavior);

    const nodes: SimNode[] = filteredGraph.nodes.map((n) => ({ ...n }));
    const nodeById = new Map(nodes.map((n) => [n.id, n]));
    const links: SimLink[] = filteredGraph.edges
      .map((e) => ({
        source: nodeById.get(e.source)!,
        target: nodeById.get(e.target)!,
        relationship: e.relationship,
      }))
      .filter((l) => l.source && l.target);

    const simulation = d3
      .forceSimulation<SimNode>(nodes)
      .force(
        'link',
        d3
          .forceLink<SimNode, SimLink>(links)
          .id((d) => d.id)
          .distance(90)
      )
      .force('charge', d3.forceManyBody().strength(-230))
      .force('center', d3.forceCenter(width / 2, height / 2))
      .force(
        'collision',
        d3.forceCollide<SimNode>().radius((d) => NODE_RADII[d.kind] + 13)
      );

    const q = search.trim().toLowerCase();

    const linkSelection = container
      .append('g')
      .attr('stroke', 'rgba(37, 34, 28, 0.22)')
      .attr('stroke-width', 1.2)
      .selectAll('line')
      .data(links)
      .join('line')
      .attr('stroke-opacity', (d) => {
        if (!q) return 0.85;
        const s = (d.source as SimNode).label.toLowerCase();
        const t = (d.target as SimNode).label.toLowerCase();
        return s.includes(q) || t.includes(q) ? 1 : 0.15;
      });

    const nodeSelection = container
      .append('g')
      .selectAll<SVGGElement, SimNode>('g')
      .data(nodes)
      .join('g')
      .style('cursor', 'pointer')
      .on('click', (_event, d) => {
        setSelectedNode(d);
      })
      .call(
        d3
          .drag<SVGGElement, SimNode>()
          .on('start', (event, d) => {
            if (!event.active) simulation.alphaTarget(0.3).restart();
            d.fx = d.x;
            d.fy = d.y;
          })
          .on('drag', (event, d) => {
            d.fx = event.x;
            d.fy = event.y;
          })
          .on('end', (event, d) => {
            if (!event.active) simulation.alphaTarget(0);
            d.fx = null;
            d.fy = null;
          })
      );

    nodeSelection
      .append('circle')
      .attr('r', (d) => NODE_RADII[d.kind])
      .attr('fill', (d) => NODE_COLORS[d.kind])
      .attr('stroke', '#25221c')
      .attr('stroke-width', 1.5)
      .attr('opacity', (d) => (!q || d.label.toLowerCase().includes(q) ? 1 : 0.25));

    nodeSelection
      .append('text')
      .text((d) => (d.label.length > 22 ? `${d.label.slice(0, 20)}…` : d.label))
      .attr('x', (d) => NODE_RADII[d.kind] + 6)
      .attr('y', 4)
      .attr('font-size', '11px')
      .attr('font-weight', '600')
      .attr('font-family', 'Plus Jakarta Sans, sans-serif')
      .attr('fill', '#25221c')
      .attr('opacity', (d) => (!q || d.label.toLowerCase().includes(q) ? 0.92 : 0.2));

    simulation.on('tick', () => {
      linkSelection
        .attr('x1', (d) => (d.source as SimNode).x ?? 0)
        .attr('y1', (d) => (d.source as SimNode).y ?? 0)
        .attr('x2', (d) => (d.target as SimNode).x ?? 0)
        .attr('y2', (d) => (d.target as SimNode).y ?? 0);

      nodeSelection.attr('transform', (d) => `translate(${d.x ?? 0},${d.y ?? 0})`);
    });

    return () => {
      simulation.stop();
    };
  }, [filteredGraph, search]);

  const selectedConnections = useMemo(() => {
    if (!selectedNode || !graphData) return [];
    const nodeMap = new Map(graphData.nodes.map((n) => [n.id, n]));
    return graphData.edges
      .filter((e) => e.source === selectedNode.id || e.target === selectedNode.id)
      .map((e) => {
        const otherId = e.source === selectedNode.id ? e.target : e.source;
        const otherNode = nodeMap.get(otherId);
        return otherNode
          ? {
              node: otherNode,
              relationship: e.relationship,
              direction: e.source === selectedNode.id ? 'outgoing' : 'incoming',
            }
          : null;
      })
      .filter(Boolean) as Array<{
      node: GraphNode;
      relationship: string;
      direction: 'outgoing' | 'incoming';
    }>;
  }, [selectedNode, graphData]);

  const handleZoom = (factor: number) => {
    if (!svgRef.current || !zoomBehaviorRef.current) return;
    d3.select(svgRef.current).transition().duration(180).call(zoomBehaviorRef.current.scaleBy, factor);
  };

  const handleReset = () => {
    if (!svgRef.current || !zoomBehaviorRef.current) return;
    d3.select(svgRef.current)
      .transition()
      .duration(220)
      .call(zoomBehaviorRef.current.transform, d3.zoomIdentity);
  };

  const navigateToNode = (node: GraphNode) => {
    if (node.kind === 'community') {
      setSelectedCommunityId(Number(node.entityId));
      setActiveTab('communities');
    } else if (node.kind === 'project') {
      setSelectedProjectId(Number(node.entityId));
      setActiveTab('projects');
    } else if (node.kind === 'person') {
      setSelectedPersonId(Number(node.entityId));
      setActiveTab('discover');
    } else {
      setActiveTab('discover');
    }
  };

  return (
    <div className="space-y-10">
      {/* Header Poster Band */}
      <section className="bg-[#eee1c0] text-[#25221c] border border-[#25221c] rounded-[12px] p-6 md:p-10 space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2">
            <EyebrowTag fill="white">Connection Map</EyebrowTag>
            <h1 className="poster-h2 text-[#25221c]">ECOSYSTEM GRAPH</h1>
            <p className="text-[14px] md:text-[15px] text-[#25221c]/80 max-w-[60ch]">
              See how FUT Minna students, tech groups, projects, and skills connect. Drag any
              circle to move it, scroll to zoom, or click a circle to inspect it.
            </p>
          </div>
          {graphData && (
            <div className="px-4 py-2 rounded-[100px] border border-[#25221c] bg-[#d5a236] text-[#25221c] text-[11px] font-mono tabular-nums font-bold uppercase tracking-[0.06em] shrink-0">
              {graphData.nodes.length} items · {graphData.edges.length} links
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-[#25221c]/60 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Find a person, group, or skill..."
              className="poster-input w-full pl-11 pr-4"
            />
          </div>
          <div className="md:col-span-7 flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'community', label: 'Groups' },
                { id: 'project', label: 'Projects' },
                { id: 'person', label: 'People' },
                { id: 'technology', label: 'Skills' },
                { id: 'interest', label: 'Interests' },
              ] as const
            ).map((tab) => {
              const active = kindFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setKindFilter(tab.id)}
                  className={`relative h-[40px] px-4 rounded-[100px] border border-[#25221c] text-[12px] uppercase tracking-[0.06em] font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer overflow-hidden ${
                    active
                      ? 'text-[#25221c]'
                      : 'bg-[#fefefe] text-[#25221c] hover:bg-[#1c1c1c] hover:text-[#fefefe]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="graph-kind-pill"
                      transition={{ duration: 0.22, ease: PLAYFUL_EASE }}
                      className="absolute inset-0 bg-[#d5a236] -z-0"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Graph Canvas + Inspector Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-8 bg-[#fefefe] text-[#25221c] border border-[#25221c] rounded-[12px] relative overflow-hidden">
          {/* Legend */}
          <div className="px-5 py-3.5 border-b border-[#25221c] bg-[#eee1c0] flex flex-wrap items-center justify-between gap-3 text-[11px] uppercase tracking-[0.08em] font-bold">
            <div className="flex flex-wrap items-center gap-4">
              {(
                [
                  ['community', 'Community'],
                  ['project', 'Project'],
                  ['person', 'Person'],
                  ['technology', 'Technology'],
                  ['interest', 'Interest'],
                ] as const
              ).map(([k, label]) => (
                <span key={k} className="inline-flex items-center gap-1.5">
                  <span
                    className="w-3 h-3 rounded-full inline-block border border-[#25221c]"
                    style={{ backgroundColor: NODE_COLORS[k] }}
                  />
                  <span>{label}</span>
                </span>
              ))}
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => handleZoom(1.25)}
                aria-label="Zoom in"
                className="w-8 h-8 rounded-full border border-[#25221c] bg-[#fefefe] hover:bg-[#d5a236] inline-flex items-center justify-center cursor-pointer transition-colors"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => handleZoom(0.8)}
                aria-label="Zoom out"
                className="w-8 h-8 rounded-full border border-[#25221c] bg-[#fefefe] hover:bg-[#d5a236] inline-flex items-center justify-center cursor-pointer transition-colors"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={handleReset}
                aria-label="Reset view"
                className="w-8 h-8 rounded-full border border-[#25221c] bg-[#fefefe] hover:bg-[#d5a236] inline-flex items-center justify-center cursor-pointer transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {loading ? (
            <div className="h-[560px] flex items-center justify-center text-[14px] text-[#25221c]/70">
              Computing ecosystem relationship graph...
            </div>
          ) : (
            <svg
              ref={svgRef}
              className="w-full h-[560px] bg-[#fefefe] select-none"
              role="img"
              aria-label="Interactive FUT Minna Ecosystem Relationship Graph"
            />
          )}
        </div>

        {/* Node Inspector */}
        <aside className="lg:col-span-4 bg-[#eee1c0] text-[#25221c] border border-[#25221c] rounded-[12px] p-6 flex flex-col justify-between">
          <AnimatePresence mode="wait">
            {!selectedNode ? (
              <motion.div
                key="empty-inspector"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-4"
              >
                <div className="flex items-center gap-2 text-[#445ee9]">
                  <Maximize2 className="w-4 h-4" />
                  <span className="poster-eyebrow">Details Panel</span>
                </div>
                <h2 className="poster-statement text-[28px]">CLICK ANY CIRCLE</h2>
                <p className="text-[14px] text-[#25221c]/80 leading-[1.6]">
                  Select a circle on the map to see who belongs to which tech group, which skills
                  power a project, and jump straight to its page.
                </p>
                <div className="pt-4 border-t border-[#25221c]/15 text-[11px] uppercase tracking-[0.08em] font-semibold text-[#25221c]/65">
                  {graphData ? `${graphData.nodes.length} indexed items` : 'Graph ready'}
                </div>
              </motion.div>
            ) : (
              <motion.div
                key={selectedNode.id}
                initial={reduced ? { opacity: 0 } : { opacity: 0, y: 10 }}
                animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
                exit={reduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
                transition={{ duration: 0.2, ease: PLAYFUL_EASE }}
                className="space-y-5 overflow-y-auto max-h-[540px]"
              >
                <div className="space-y-2 pb-4 border-b border-[#25221c]/20">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="poster-eyebrow text-[#445ee9]">{selectedNode.kind}</span>
                    {selectedNode.verified && (
                      <StickerBadge color="gold" rotate={-2}>
                        Verified
                      </StickerBadge>
                    )}
                    {selectedNode.isDemo && (
                      <StickerBadge color="coral" rotate={2}>
                        Demo
                      </StickerBadge>
                    )}
                  </div>
                  <h2 className="poster-statement text-[28px]">{selectedNode.label}</h2>
                  <p className="text-[13px] text-[#25221c]/80">{selectedNode.subtitle}</p>
                </div>

                {(selectedNode.kind === 'community' ||
                  selectedNode.kind === 'project' ||
                  selectedNode.kind === 'person') && (
                  <PosterButton
                    variant="primary"
                    onClick={() => navigateToNode(selectedNode)}
                    className="w-full !h-[46px]"
                  >
                    <span>Open {selectedNode.kind}</span>
                  </PosterButton>
                )}

                <div className="space-y-2">
                  <div className="poster-eyebrow text-[#25221c]/70">
                    Connections ({selectedConnections.length})
                  </div>
                  <div className="divide-y divide-[#25221c]/15">
                    {selectedConnections.map((conn, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setSelectedNode(conn.node)}
                        className="w-full py-2.5 px-2 rounded-[8px] text-left hover:bg-[#fefefe] transition-colors cursor-pointer"
                      >
                        <div className="text-[10px] uppercase tracking-[0.1em] text-[#445ee9] font-bold">
                          {conn.relationship} · {conn.node.kind}
                        </div>
                        <div className="text-[13px] font-bold text-[#25221c]">
                          {conn.node.label}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </aside>
      </div>
    </div>
  );
};
