import html2canvas from 'html2canvas';
import { ChatInterface, MessageInterface } from '@type/chat';
import { Prompt } from '@type/prompt';

// Function to convert HTML to an image using html2canvas
export const htmlToImg = async (html: HTMLDivElement) => {
  const needResize = window.innerWidth >= 1024;
  const initialWidth = html.style.width;
  if (needResize) {
    html.style.width = '1023px';
  }
  const canvas = await html2canvas(html);
  if (needResize) html.style.width = initialWidth;
  const dataURL = canvas.toDataURL('image/png');
  return dataURL;
};

// Function to download the image as a file
export const downloadImg = (imgData: string, fileName: string) => {
  const link = document.createElement('a');
  link.href = imgData;
  link.download = fileName;
  link.click();
  link.remove();
};

// // Function to convert a chat object to markdown format
// export const chatToMarkdown = (chat: ChatInterface) => {
//   let markdown = `# ${chat.title}\n\n`;
//   chat.messages.forEach((message) => {
//     markdown += `### **${message.role}**:\n\n${message.content}\n\n---\n\n`;
//   });
//   return markdown;
// };

// Function to download the markdown content as a file
export const downloadMarkdown = (markdown: string, fileName: string) => {
  const link = document.createElement('a');
  const markdownFile = new Blob([markdown], { type: 'text/markdown' });
  link.href = URL.createObjectURL(markdownFile);
  link.download = fileName;
  link.click();
  link.remove();
};

export const getMessages = (chat: ChatInterface) => {
  const messages: MessageInterface[] = [];
  let currentMessage: MessageInterface | undefined = chat.messages;
  while (currentMessage) {
    messages.push(currentMessage);
    currentMessage = currentMessage.children.at(currentMessage.childId);
  }
  // messages.shift(); // remove the first dummy message
  return messages;
};

interface ChainInfo {
  chain: number[];
  length: number;
}

const getMessageWeight = (
  message: MessageInterface,
  ignoreIdentified: boolean
): number => (ignoreIdentified && message.identifier ? 0 : 1);

export const getMessageCount = (
  chat: ChatInterface,
  ignoreIdentified = false
): number => {
  const countChildren = (message: MessageInterface): number =>
    message.children.reduce(
      (total, child) =>
        total +
        getMessageWeight(child, ignoreIdentified) +
        countChildren(child),
      0
    );
  return countChildren(chat.messages);
};

const getDeepestChildChain = (
  message: MessageInterface,
  ignoreIdentified: boolean
): ChainInfo => {
  let longest: ChainInfo = { chain: [], length: 0 };
  message.children.forEach((child, index) => {
    const descendant = getDeepestChildChain(child, ignoreIdentified);
    const chainInfo: ChainInfo = {
      chain: [index, ...descendant.chain],
      length: getMessageWeight(child, ignoreIdentified) + descendant.length,
    };
    if (
      longest.chain.length === 0 ||
      chainInfo.length > longest.length ||
      (chainInfo.length === longest.length && index === message.childId)
    ) {
      longest = chainInfo;
    }
  });
  return longest;
};

// Returns the childId path following the deepest branch from a message.
export const getDeepestChain = (
  message: MessageInterface,
  ignoreIdentified = false
): number[] => getDeepestChildChain(message, ignoreIdentified).chain;

export const getLongestChainLength = (
  chat: ChatInterface,
  ignoreIdentified = false
): number => getDeepestChildChain(chat.messages, ignoreIdentified).length;

const getLeafChains = (
  message: MessageInterface,
  ignoreIdentified: boolean
): ChainInfo[] => {
  if (message.children.length === 0) return [{ chain: [], length: 0 }];
  return message.children.flatMap((child, index) =>
    getLeafChains(child, ignoreIdentified).map(({ chain, length }) => ({
      chain: [index, ...chain],
      length: getMessageWeight(child, ignoreIdentified) + length,
    }))
  );
};

const getSelectedChain = (message: MessageInterface): number[] => {
  const chain: number[] = [];
  let current = message;
  while (
    current.children.length > 0 &&
    current.children[current.childId]
  ) {
    chain.push(current.childId);
    current = current.children[current.childId];
  }
  return chain;
};

// Returns the next deepest leaf chain after the currently selected chain,
// allowing the branch to diverge at any depth beneath this message.
export const getNextDeepestChain = (
  message: MessageInterface,
  ignoreIdentified = false
): number[] | null => {
  const chains = getLeafChains(message, ignoreIdentified)
    .map((info, order) => ({ ...info, order }))
    .sort((a, b) => b.length - a.length || a.order - b.order);
  if (chains.length <= 1) return null;

  const current = getSelectedChain(message);
  const currentIndex = chains.findIndex(
    (chain) =>
      chain.chain.length === current.length &&
      chain.chain.every((id, index) => id === current[index])
  );
  return chains[(currentIndex + 1) % chains.length].chain;
};

export const simpleMustache = (template: string, prompts: Prompt[]) => {
  let result = template;
  prompts.forEach((prompt) => {
    // support  arbitrary whitespace around the variable name
    const regex = new RegExp(`{{\\s*${prompt.name}\\s*}}`, 'g');
    result = result.replace(regex, prompt.prompt);
  });
  // built-in {{roll N}} macro — each match gets a new random number 1..N
  result = result.replace(/{{\s*roll\s+(\d+)\s*}}/g, (_, numStr) => {
    const max = parseInt(numStr, 10);
    return String(Math.floor(Math.random() * max) + 1);
  });
  result = result.replace(/{{\s*uuid\s*}}/g, (_) => {
    return crypto.randomUUID();
  });
  return result;
}