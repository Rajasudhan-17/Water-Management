import { useState } from 'react';
import { CampusBlock } from '@/types/navigation';

export const CAMPUS_BLOCKS: CampusBlock[] = [
  { id: 'all', name: 'All Campus Blocks', code: 'ALL', tanksCount: 14, pumpsCount: 8, status: 'operational' },
  { id: 'blk-a', name: 'Academic Block A (Engineering)', code: 'BLK-A', tanksCount: 4, pumpsCount: 2, status: 'operational' },
  { id: 'blk-b', name: 'Science & Research Complex', code: 'BLK-B', tanksCount: 3, pumpsCount: 2, status: 'operational' },
  { id: 'blk-c', name: 'Student Residences & Dining', code: 'BLK-C', tanksCount: 5, pumpsCount: 2, status: 'operational' },
  { id: 'blk-d', name: 'Sports Complex & Central Utility', code: 'BLK-D', tanksCount: 2, pumpsCount: 2, status: 'standby' },
];

export function useBlockFilter() {
  const [selectedBlockId, setSelectedBlockId] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const selectedBlock = CAMPUS_BLOCKS.find((b) => b.id === selectedBlockId) || CAMPUS_BLOCKS[0];

  const filteredBlocks = CAMPUS_BLOCKS.filter(
    (b) =>
      b.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.code.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return {
    blocks: CAMPUS_BLOCKS,
    filteredBlocks,
    selectedBlock,
    selectedBlockId,
    setSelectedBlockId,
    searchQuery,
    setSearchQuery,
  };
}
