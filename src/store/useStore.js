import { create } from 'zustand';
import { addEdge, applyNodeChanges, applyEdgeChanges } from 'reactflow';
import { v4 as uuidv4 } from 'uuid';

const initialNodes = [
  {
    id: 'node-1',
    type: 'section',
    position: { x: 250, y: 5 },
    data: { label: 'Kezdő Szekció' },
  },
];

const useStore = create((set, get) => ({
  nodes: initialNodes,
  edges: [],
  onNodesChange: (changes) => {
    set({
      nodes: applyNodeChanges(changes, get().nodes),
    });
  },
  onEdgesChange: (changes) => {
    set({
      edges: applyEdgeChanges(changes, get().edges),
    });
  },
  onConnect: (connection) => {
    set({
      edges: addEdge(connection, get().edges),
    });
  },
  addNode: (type, position) => {
    const id = uuidv4();
    const newNode = {
      id,
      type,
      position,
      data: {
        label: type === 'section' ? 'Új Szekció' : 'Új Kérdés',
        questionType: 'yesno',
        threshold: 0,
        questionText: '',
      },
    };
    set({
      nodes: [...get().nodes, newNode],
    });
  },
  deleteNode: (nodeId) => {
    set({
      nodes: get().nodes.filter((node) => node.id !== nodeId),
      edges: get().edges.filter((edge) => edge.source !== nodeId && edge.target !== nodeId),
    });
  },
  deleteEdge: (edgeId) => {
    set({
      edges: get().edges.filter((edge) => edge.id !== edgeId),
    });
  },
  updateNodeData: (nodeId, newData) => {
    set({
      nodes: get().nodes.map((node) =>
        node.id === nodeId ? { ...node, data: { ...node.data, ...newData } } : node
      ),
    });
  },
  saveToLocalStorage: () => {
    const { nodes, edges } = get();
    localStorage.setItem('form-builder-data', JSON.stringify({ nodes, edges }));
  },
  loadFromLocalStorage: () => {
    const data = localStorage.getItem('form-builder-data');
    if (data) {
      const { nodes, edges } = JSON.parse(data);
      set({ nodes, edges });
    }
  },
}));

export default useStore;
