const BASE = 'https://api.etherscan.io/v2/api';
const KEY = process.env.ETHERSCAN_API_KEY || '';

async function etherscanFetch(params: Record<string, string | number>): Promise<unknown> {
  const url = new URL(BASE);
  url.searchParams.set('apikey', KEY);
  for (const [k, v] of Object.entries(params)) {
    url.searchParams.set(k, String(v));
  }
  const res = await fetch(url.toString(), { next: { revalidate: 0 } });
  if (!res.ok) throw new Error(`Etherscan HTTP ${res.status}`);
  const json = await res.json() as { status: string; message: string; result: unknown };
  if (json.status === '0' && json.message !== 'No transactions found') {
    if (String(json.result).includes('Max rate limit')) {
      throw new Error('RATE_LIMIT');
    }
  }
  return json.result;
}

export async function getSourceCode(chainId: number, address: string) {
  const result = await etherscanFetch({
    chainid: chainId,
    module: 'contract',
    action: 'getsourcecode',
    address,
  }) as unknown[];
  if (!result || !Array.isArray(result) || result.length === 0) return null;
  const src = result[0] as Record<string, string>;
  return {
    contractName: src.ContractName || '',
    compilerVersion: src.CompilerVersion || '',
    isVerified: Boolean(src.ABI && src.ABI !== 'Contract source code not verified'),
    sourceCode: src.SourceCode || '',
    abi: src.ABI || '',
    creationDate: '',
  };
}

export async function getTokenSupply(chainId: number, contractAddress: string): Promise<string | null> {
  try {
    const result = await etherscanFetch({
      chainid: chainId,
      module: 'stats',
      action: 'tokensupply',
      contractaddress: contractAddress,
    });
    return result ? String(result) : null;
  } catch {
    return null;
  }
}

export async function getTokenHolderCount(chainId: number, contractAddress: string): Promise<number | null> {
  try {
    const result = await etherscanFetch({
      chainid: chainId,
      module: 'token',
      action: 'tokenholdercount',
      contractaddress: contractAddress,
    });
    return result ? parseInt(String(result), 10) : null;
  } catch {
    return null;
  }
}

export interface EtherscanHolder {
  TokenHolderAddress: string;
  TokenHolderQuantity: string;
}

export async function getTopTokenHolders(
  chainId: number,
  contractAddress: string,
  page = 1,
  offset = 10
): Promise<EtherscanHolder[]> {
  try {
    const result = await etherscanFetch({
      chainid: chainId,
      module: 'token',
      action: 'tokenholderlist',
      contractaddress: contractAddress,
      page,
      offset,
    });
    if (!Array.isArray(result)) return [];
    return result as EtherscanHolder[];
  } catch {
    return [];
  }
}

export async function isContract(chainId: number, address: string): Promise<boolean> {
  try {
    const result = await etherscanFetch({
      chainid: chainId,
      module: 'proxy',
      action: 'eth_getCode',
      address,
      tag: 'latest',
    });
    return typeof result === 'string' && result !== '0x' && result.length > 2;
  } catch {
    return false;
  }
}
