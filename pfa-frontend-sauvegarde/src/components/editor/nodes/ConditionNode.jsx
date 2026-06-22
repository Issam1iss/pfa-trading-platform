import React from 'react';
import { Handle, Position } from 'reactflow';

export default function ConditionNode({ data }) {
  return (
    <div style={{ background: '#ebf8ff', padding: '15px', borderRadius: '8px', border: '1px solid #3182ce', width: '200px' }}>
      
      <Handle 
        type="target" 
        position={Position.Top} 
        id="in" 
        style={{ width: '12px', height: '12px', background: '#3182ce' }} 
      />
      
      <div style={{ fontWeight: 'bold', marginBottom: '10px', textAlign: 'center', color: '#2b6cb0' }}>
        ❓ Condition
      </div>

      <select 
        defaultValue={data?.operator || "cross_over"} 
        style={{ width: '100%', padding: '5px', borderRadius: '4px', border: '1px solid #90cdf4' }}
      >
        <option value=">">Est supérieur à (&gt;)</option>
        <option value="<">Est inférieur à (&lt;)</option>
        <option value="cross_over">Croise à la hausse</option>
        <option value="cross_under">Croise à la baisse</option>
      </select>

      <Handle 
        type="source" 
        position={Position.Bottom} 
        id="out" 
        style={{ width: '12px', height: '12px', background: '#3182ce' }} 
      />
      <Handle 
        type="target" 
        position={Position.Left} 
        id="left"  // ← IMPORTANT
        style={{ width: '14px', height: '14px', background: '#10b981' }} 
    />

    
    <Handle 
        type="target" 
        position={Position.Right} 
        id="right"  // ← IMPORTANT
        style={{ width: '14px', height: '14px', background: '#10b981' }} 
    />
    </div>
  );
}