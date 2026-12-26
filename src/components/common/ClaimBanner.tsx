import React, { useEffect, useState } from "react";
import { Gift } from "lucide-react";
import Web3 from "web3";
import { useWeb3 } from "../../hooks/useWeb3";

// Placeholder: replace with the real claim link (nst.nectareous.io)
const CLAIM_URL = "https://example.com/claim";

// Registration contract on opBNB mainnet. Read over a public RPC so the check
// does not depend on which network the wallet is currently on.
const OPBNB_RPC_URL = "https://opbnb-mainnet-rpc.bnbchain.org";
const REGISTRY_ADDRESS = "0x3e10ab9174427f734c1e8af5235e0f0e9a14facf";
const REGISTRY_ABI = [
  {
    type: "function",
    name: "isRegistered",
    stateMutability: "view",
    inputs: [{ name: "account", type: "address" }],
    outputs: [{ name: "", type: "bool" }],
  },
] as const;

const hasClaimed = (key: string): boolean => {
  try {
    return localStorage.getItem(key) !== null;
  } catch {
    return false;
  }
};

const ClaimBanner: React.FC = () => {
  const { account } = useWeb3();
  const storageKey = `claimed:${account?.toLowerCase()}`;
  // Remembers a claim made in this session, even if storage is blocked
  const [claimedKey, setClaimedKey] = useState<string | null>(null);
  // Result of the on-chain check, kept with the wallet it belongs to
  const [registry, setRegistry] = useState<{ account: string; isRegistered: boolean } | null>(null);

  useEffect(() => {
    if (!account) return;
    let cancelled = false;

    const contract = new new Web3(OPBNB_RPC_URL).eth.Contract(REGISTRY_ABI, REGISTRY_ADDRESS);
    contract.methods
      .isRegistered(account)
      .call()
      .then((result) => {
        if (!cancelled) setRegistry({ account, isRegistered: Boolean(result) });
      })
      .catch((err) => {
        console.error("Error checking claim registration:", err);
      });

    return () => {
      cancelled = true;
    };
  }, [account]);

  if (claimedKey === storageKey || hasClaimed(storageKey)) {
    return null;
  }

  // Show only once the contract confirms this wallet is not registered
  if (!account || registry?.account !== account || registry.isRegistered) {
    return null;
  }

  const handleClaim = () => {
    window.open(CLAIM_URL, "_blank", "noopener,noreferrer");
    try {
      localStorage.setItem(storageKey, "1");
    } catch {
      // Storage blocked: the box stays hidden until the page is left
    }
    setClaimedKey(storageKey);
  };

  return (
    <div className="bg-slate-700 rounded-xl p-6 shadow-lg flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div className="flex items-center space-x-3">
        <Gift className="text-blue-400" size={24} />
        <h3 className="text-xl font-semibold text-white">Claim your reward</h3>
      </div>
      <button
        type="button"
        onClick={handleClaim}
        className="bg-blue-600 hover:bg-blue-500 text-white font-medium rounded-lg px-6 py-2 transition-colors cursor-pointer"
      >
        Claim
      </button>
    </div>
  );
};

export default ClaimBanner;
