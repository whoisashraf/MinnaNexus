import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as d3 from 'd3';
import { Maximize2, RotateCcw, Search, ZoomIn, ZoomOut } from 'lucide-react';
import { useEcosystem } from '../context/AuthContext';
import { apiFetch } from '../lib/api';
import { GraphEdge, GraphNode } from '../types/ecosystem';

interface SimNode extends GraphNode, d3.SimulationNodeDatum {
  x?: number;
  y?: number;
}

interface SimLink extends d3.SimulationLinkDatum<SimNode> {
  relationship: string;
}

const NODE_COLORS: Record<GraphNode['kind'], string> = {
  community: '#0f766e',
  project: '#2563eb',
  person: '#0f172a',
  technology: '#d97706',
  interest: '#64748b',
};

const NODE_RADII: Record<GraphNode['kind'], number> = {
  community: 15,
  project: 12,
  person: 10,
  technology: 7,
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
          .distance(85)
      )
      .force('charge', d3.forceManyBody().strength(-220))
      .force('center', d3.forceCenter(width / 2, height / 2))
      .force(
        'collision',
        d3.forceCollide<SimNode>().radius((d) => NODE_RADII[d.kind] + 12)
      );

    const q = search.trim().toLowerCase();

    const linkSelection = container
      .append('g')
      .attr('stroke', '#cbd5e1')
      .attr('stroke-width', 1.2)
      .selectAll('line')
      .data(links)
      .join('line')
      .attr('stroke-opacity', (d) => {
        if (!q) return 0.75;
        const s = (d.source as SimNode).label.toLowerCase();
        const t = (d.target as SimNode).label.toLowerCase();
        return s.includes(q) || t.includes(q) ? 0.95 : 0.15;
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
      .attr('stroke', '#ffffff')
      .attr('stroke-width', 2)
      .attr('opacity', (d) => (!q || d.label.toLowerCase().includes(q) ? 1 : 0.25));

    nodeSelection
      .append('text')
      .text((d) => (d.label.length > 22 ? `${d.label.slice(0, 20)}…` : d.label))
      .attr('x', (d) => NODE_RADII[d.kind] + 5)
      .attr('y', 4)
      .attr('font-size', '11px')
      .attr('font-family', 'Plus Jakarta Sans, sans-serif')
      .attr('fill', '#1e293b')
      .attr('opacity', (d) => (!q || d.label.toLowerCase().includes(q) ? 0.9 : 0.2));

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
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-slate-900">
              Interactive Ecosystem Graph
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Explore verified relationships connecting FUT Minna builders, communities, projects,
              technologies, and shared interests.
            </p>
          </div>
          {graphData && (
            <div className="text-xs font-mono tabular-nums text-slate-500">
              {graphData.nodes.length} entities · {graphData.edges.length} verified links
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Highlight a community, person, project, or technology..."
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-teal-700"
            />
          </div>
          <div className="md:col-span-7 flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto">
            {(
              [
                { id: 'all', label: 'All Entities' },
                { id: 'community', label: 'Communities' },
                { id: 'project', label: 'Projects' },
                { id: 'person', label: 'People' },
                { id: 'technology', label: 'Technologies' },
                { id: 'interest', label: 'Interests' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setKindFilter(tab.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 ${
                  kindFilter === tab.id ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Graph Canvas + Inspector Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl relative overflow-hidden">
          {/* Legend */}
          <div className="px-5 py-3 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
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
                    className="w-2.5 h-2.5 rounded-full inline-block"
                    style={{ backgroundColor: NODE_COLORS[k] }}
                  />
                  <span>{label}</span>
                </span>
              ))}
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => handleZoom(1.25)}
                aria-label="Zoom in"
                className="p-1.5 rounded border border-slate-200 hover:bg-slate-50"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => handleZoom(0.8)}
                aria-label="Zoom out"
                className="p-1.5 rounded border border-slate-200 hover:bg-slate-50"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={handleReset}
                aria-label="Reset view"
                className="p-1.5 rounded border border-slate-200 hover:bg-slate-50"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {loading ? (
            <div className="h-[560px] flex items-center justify-center text-sm text-slate-500">
              Computing ecosystem relationship graph...
            </div>
          ) : (
            <svg
              ref={svgRef}
              className="w-full h-[560px] bg-slate-50/40 select-none"
              role="img"
              aria-label="Interactive FUT Minna Ecosystem Relationship Graph"
            />
          )}
        </div>

        {/* Node Inspector */}
        <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between">
          {!selectedNode ? (
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-slate-500">
                <Maximize2 className="w-4 h-4" />
                <span className="text-xs font-semibold uppercase tracking-wide">
                  Node Inspector
                </span>
              </div>
              <h2 className="font-display text-lg font-semibold text-slate-900">
                Select any node in the graph
              </h2>
              <p className="text-xs text-slate-600 leading-relaxed">
                Click a community, person, project, or technology node to inspect its verified
                connections across faculties and jump directly to its profile workspace.
              </p>
              <p className="text-xs text-slate-500 pt-2 border-t border-slate-100">
                Tip: Drag nodes to rearrange clusters, or scroll to zoom into dense hubs.
              </p>
            </div>
          ) : (
            <div className="space-y-4 overflow-y-auto max-h-[540px]">
              <div className="space-y-1 pb-3 border-b border-slate-200">
                <div className="text-xs text-slate-500 capitalize">
                  {selectedNode.kind}
                  {selectedNode.verified ? ' · Verified' : ''}
                  {selectedNode.isDemo ? ' · Demo' : ''}
                </div>
                <h2 className="font-display text-lg font-bold text-slate-900">
                  {selectedNode.label}
                </h2>
                <p className="text-xs text-slate-600">{selectedNode.subtitle}</p>
              </div>

              {(selectedNode.kind === 'community' ||
                selectedNode.kind === 'project' ||
                selectedNode.kind === 'person') && (
                <button
                  type="button"
                  onClick={() => navigateToNode(selectedNode)}
                  className="w-full py-2 px-4 rounded-lg bg-teal-700 text-white text-xs font-semibold hover:bg-teal-800"
                >
                  Open {selectedNode.kind} profile →
                </button>
              )}

              <div className="space-y-2">
                <div className="text-xs font-semibold text-slate-500">
                  Verified Connections ({selectedConnections.length})
                </div>
                <div className="divide-y divide-slate-100">
                  {selectedConnections.map((conn, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setSelectedNode(conn.node)}
                      className="w-full py-2.5 text-left hover:bg-slate-50 transition-colors"
                    >
                      <div className="text-[11px] text-teal-800 font-medium capitalize">
                        {conn.relationship} · {conn.node.kind}
                      </div>
                      <div className="text-xs font-semibold text-slate-900">{conn.node.label}</div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};
