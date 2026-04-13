'use client';
import { motion } from 'framer-motion';
import { Check, Loader2, AlertCircle, Circle } from 'lucide-react';

interface WorkflowNode {
  id: string;
  label: string;
  status: 'pending' | 'running' | 'completed' | 'error';
  icon?: React.ReactNode;
  color?: string;
}

interface WorkflowGraphProps {
  nodes: WorkflowNode[];
  className?: string;
}

export default function WorkflowGraph({ nodes, className = '' }: WorkflowGraphProps) {
  return (
    <div className={`flex items-center gap-0 w-full overflow-x-auto py-4 px-2 ${className}`}>
      {nodes.map((node, i) => (
        <div key={node.id} className="flex items-center" style={{ flex: i < nodes.length - 1 ? 1 : 'none' }}>
          {/* Node */}
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: i * 0.1, type: 'spring', stiffness: 200, damping: 20 }}
            className="flex flex-col items-center gap-2 shrink-0"
          >
            <div
              className={`workflow-node ${node.status}`}
              style={node.status === 'completed' ? { borderColor: node.color ? `${node.color}80` : undefined, background: node.color ? `${node.color}15` : undefined } : {}}
            >
              {node.status === 'completed' && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 15 }}
                >
                  <Check className="w-5 h-5 text-emerald-400" />
                </motion.div>
              )}
              {node.status === 'running' && (
                <Loader2 className="w-5 h-5 text-sky-400 animate-spin" />
              )}
              {node.status === 'error' && (
                <AlertCircle className="w-5 h-5 text-red-400" />
              )}
              {node.status === 'pending' && (
                <Circle className="w-4 h-4 text-slate-600" />
              )}
            </div>
            <span className={`text-xs font-medium whitespace-nowrap ${
              node.status === 'completed' ? 'text-emerald-400' :
              node.status === 'running' ? 'text-sky-400' :
              node.status === 'error' ? 'text-red-400' :
              'text-slate-500'
            }`}>
              {node.label}
            </span>
          </motion.div>

          {/* Edge */}
          {i < nodes.length - 1 && (
            <div className={`workflow-edge mx-2 min-w-[30px] ${
              nodes[i + 1].status === 'pending' ? '' :
              node.status === 'completed' ? 'completed' :
              node.status === 'running' ? 'active' : ''
            }`} />
          )}
        </div>
      ))}
    </div>
  );
}
