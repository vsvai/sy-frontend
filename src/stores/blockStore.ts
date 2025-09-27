// pinea store to store block data
//
import { defineStore } from "pinia";
import { Block } from "~/models";
// composition api

export const useBlockStore = defineStore("block",()=>{
const blocks = ref<Block[]>([]);


const addBlock = (block: Block) => {
  blocks.value.push(block);
  return true;
}

const addBlocks = (blocksData:Block[])=>{
  blocks.value= blocksData;
  return true;
}

const getBlocks = ()=>{
  return blocks.value;
}
return {
  blocks,
  addBlock,
  addBlocks,
  getBlocks
}
}
);
