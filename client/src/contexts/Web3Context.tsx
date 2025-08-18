import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface Web3ContextType {
  isConnected: boolean;
  walletAddress: string | null;
  connectWallet: () => Promise<void>;
  disconnectWallet: () => void;
  isLoading: boolean;
}

const Web3Context = createContext<Web3ContextType | undefined>(undefined);

export const useWeb3 = () => {
  const context = useContext(Web3Context);
  if (context === undefined) {
    throw new Error('useWeb3 must be used within a Web3Provider');
  }
  return context;
};

interface Web3ProviderProps {
  children: ReactNode;
}

export const Web3Provider: React.FC<Web3ProviderProps> = ({ children }) => {
  const [isConnected, setIsConnected] = useState(false);
  const [walletAddress, setWalletAddress] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const connectWallet = async () => {
    setIsLoading(true);
    try {
      // Prefer EVM (MetaMask); if not present, try Phantom (Solana)
      if (typeof window.ethereum !== 'undefined') {
        const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
        if (accounts?.length > 0) {
          setWalletAddress(accounts[0]);
          setIsConnected(true);
        }
      } else if (typeof window.solana !== 'undefined') {
        const resp = await window.solana.connect();
        const pubkey = resp?.publicKey?.toString?.();
        if (pubkey) {
          setWalletAddress(pubkey);
          setIsConnected(true);
        }
      } else {
        alert('Please install MetaMask (EVM) or Phantom (Solana) to use wallet features');
      }
    } catch (error) {
      console.error('Error connecting wallet:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const disconnectWallet = () => {
    setWalletAddress(null);
    setIsConnected(false);
    
    // Remove from backend
    fetch('http://localhost:5000/api/web3/disconnect-wallet', {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      }
    });
  };

  useEffect(() => {
    // Check if any wallet is already connected
    if (typeof window.ethereum !== 'undefined') {
      window.ethereum.request({ method: 'eth_accounts' }).then((accounts: string[]) => {
        if (accounts?.length > 0) {
          setWalletAddress(accounts[0]);
          setIsConnected(true);
        }
      });
    } else if (typeof window.solana !== 'undefined') {
      window.solana?.connect({ onlyIfTrusted: true }).then((resp: any) => {
        const pubkey = resp?.publicKey?.toString?.();
        if (pubkey) {
          setWalletAddress(pubkey);
          setIsConnected(true);
        }
      }).catch(() => {});
    }
  }, []);

  return (
    <Web3Context.Provider value={{ 
      isConnected, 
      walletAddress, 
      connectWallet, 
      disconnectWallet, 
      isLoading 
    }}>
      {children}
    </Web3Context.Provider>
  );
};

// Extend Window interface for TypeScript
declare global {
  interface Window {
    ethereum?: any;
    solana?: any;
  }
}
