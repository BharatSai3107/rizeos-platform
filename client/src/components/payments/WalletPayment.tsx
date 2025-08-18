import React, { useMemo, useState } from 'react';
import { Wallet, Loader2, CheckCircle, AlertCircle, ArrowLeft, Link as LinkIcon } from 'lucide-react';

type Chain = 'solana' | 'evm';

interface JobDetails {
	title: string;
	companyName: string;
	location: string;
	description: string;
	requirements: string;
	benefits?: string;
	jobType?: string;
	experience?: string;
	salary?: string;
}

interface WalletPaymentProps {
	jobDetails: JobDetails;
	onCancel: () => void;
	onSuccess?: (result: { txHash: string; chain: Chain }) => void;
	onError?: (message: string) => void;
}

declare global {
	interface Window {
		ethereum?: any;
		solana?: any;
	}
}

const ADMIN_SOL_ADDRESS = (process.env.REACT_APP_ADMIN_SOL_ADDRESS || '5NKQSJuraNneoTktbzKqQPyc18oWmFhU6bthoVghBhvd').trim();
const ADMIN_EVM_ADDRESS = (process.env.REACT_APP_ADMIN_EVM_ADDRESS || '').trim();
const SOLANA_RPC = (process.env.REACT_APP_SOLANA_RPC_URL || '').trim();

const PLATFORM_FEE_SOL = parseFloat(process.env.REACT_APP_PLATFORM_FEE_SOL || '0.0001');
const PLATFORM_FEE_ETH = parseFloat(process.env.REACT_APP_PLATFORM_FEE_ETH || '0.00001');

function parseEtherToHexWei(amountEth: number): string {
	// Avoid floating point imprecision by using strings and BigInt math
	const [intPart, fracPartRaw] = amountEth.toString().split('.');
	const fracPart = (fracPartRaw || '').padEnd(18, '0').slice(0, 18);
	const wei = BigInt(intPart || '0') * BigInt('1000000000000000000') + BigInt(fracPart || '0');
	return '0x' + wei.toString(16);
}


const WalletPayment: React.FC<WalletPaymentProps> = ({ jobDetails, onCancel, onSuccess, onError }) => {
	const [chain, setChain] = useState<Chain | null>(null);
	const [address, setAddress] = useState<string | null>(null);
	const [isProcessing, setIsProcessing] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const [success, setSuccess] = useState<string | null>(null);
	const [txHash, setTxHash] = useState<string | null>(null);

	const isEvmAvailable = typeof window.ethereum !== 'undefined';
	const isSolAvailable = typeof window.solana !== 'undefined';

	const canProceed = useMemo(() => Boolean(address && chain), [address, chain]);

	const connectWallet = async (preferred?: Chain) => {
		setError(null);
		try {
			const target: Chain | null = preferred || (isEvmAvailable ? 'evm' : isSolAvailable ? 'solana' : null);
			if (!target) {
				throw new Error('No wallet extension detected. Please install MetaMask or Phantom.');
			}

			if (target === 'evm') {
				const accounts: string[] = await window.ethereum.request({ method: 'eth_requestAccounts' });
				if (!accounts || accounts.length === 0) throw new Error('No EVM accounts returned');
				setChain('evm');
				setAddress(accounts[0]);
			} else {
				const resp = await window.solana.connect();
				const addr = resp.publicKey?.toString() || null;
				if (!addr) throw new Error('Failed to get Solana address');
				setChain('solana');
				setAddress(addr);
			}
		} catch (e: any) {
			setError(e.message || 'Failed to connect wallet');
		}
	};

	const sendPayment = async () => {
		setError(null);
		setSuccess(null);
		setIsProcessing(true);
		try {
			if (!address || !chain) throw new Error('Connect your wallet first');
			let txSignature = '';

			if (chain === 'evm') {
				if (!ADMIN_EVM_ADDRESS) throw new Error('Admin EVM wallet not configured');
				const value = parseEtherToHexWei(PLATFORM_FEE_ETH);
				const params = [{ from: address, to: ADMIN_EVM_ADDRESS, value }];
				txSignature = await window.ethereum.request({ method: 'eth_sendTransaction', params });
			} else {
				if (!ADMIN_SOL_ADDRESS) throw new Error('Admin Solana wallet not configured');
				const web3 = await import('@solana/web3.js');
				const connection = new web3.Connection(
					SOLANA_RPC || web3.clusterApiUrl('devnet'),
					'confirmed'
				);
				const from = new web3.PublicKey(address);
				const to = new web3.PublicKey(ADMIN_SOL_ADDRESS);
				const lamports = Math.round(PLATFORM_FEE_SOL * web3.LAMPORTS_PER_SOL);
				const { blockhash } = await connection.getLatestBlockhash();
				const transaction = new web3.Transaction({ recentBlockhash: blockhash, feePayer: from }).add(
					web3.SystemProgram.transfer({ fromPubkey: from, toPubkey: to, lamports })
				);
				const signed = await window.solana.signAndSendTransaction(transaction);
				txSignature = signed.signature || signed;
			}

			// Create job after payment succeeds
			const response = await fetch('http://localhost:5000/api/jobs', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
					'Authorization': `Bearer ${localStorage.getItem('token')}`
				},
				body: JSON.stringify({
					...jobDetails,
					tier: 'basic',
					paymentStatus: 'completed'
				})
			});
			const data = await response.json();
			if (!data.success) throw new Error(data.message || 'Failed to create job after payment');

			setTxHash(txSignature);
			setSuccess('Payment successful and job posted!');
			onSuccess?.({ txHash: txSignature, chain });
		} catch (e: any) {
			const message = e.message || 'Payment failed';
			setError(message);
			onError?.(message);
		} finally {
			setIsProcessing(false);
		}
	};

	return (
		<div className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/20">
			<div className="flex items-center space-x-3 mb-6">
				<div className="w-10 h-10 bg-gradient-to-r from-green-500 to-blue-600 rounded-lg flex items-center justify-center">
					<Wallet className="w-5 h-5 text-white" />
				</div>
				<div>
					<h3 className="text-xl font-bold text-white">Connect Wallet & Pay Fee</h3>
					<p className="text-gray-400 text-sm">Pay a small platform fee to post your job</p>
				</div>
			</div>

			<div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
				<div>
					<label className="block text-gray-300 text-sm mb-2">Detected Wallets</label>
					<div className="flex gap-2">
						<button
							onClick={() => connectWallet('evm')}
							disabled={!isEvmAvailable}
							className={`${isEvmAvailable ? 'bg-white/10 hover:bg-white/20 text-white' : 'bg-white/5 text-gray-500 cursor-not-allowed'} px-3 py-2 rounded-lg`}
						>
							MetaMask
						</button>
						<button
							onClick={() => connectWallet('solana')}
							disabled={!isSolAvailable}
							className={`${isSolAvailable ? 'bg-white/10 hover:bg-white/20 text-white' : 'bg-white/5 text-gray-500 cursor-not-allowed'} px-3 py-2 rounded-lg`}
						>
							Phantom
						</button>
						<button
							onClick={() => connectWallet()}
							className="px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white"
						>
							Auto
						</button>
					</div>
				</div>
				<div>
					<label className="block text-gray-300 text-sm mb-2">Fee</label>
					<div className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white">
						{chain === 'solana' ? `${PLATFORM_FEE_SOL} SOL` : chain === 'evm' ? `${PLATFORM_FEE_ETH} ETH/MATIC` : 'Select wallet'}
					</div>
				</div>
			</div>

			<div className="flex items-center justify-between gap-3">
				<button
					onClick={onCancel}
					className="px-4 py-2 rounded-lg border border-white/20 text-white hover:bg-white/10 flex items-center space-x-2"
				>
					<ArrowLeft className="w-4 h-4" />
					<span>Back</span>
				</button>
				<div className="flex items-center gap-3">
					<button
						onClick={() => connectWallet()}
						className="px-4 py-2 rounded-lg bg-blue-500 hover:bg-blue-600 text-white"
					>
						{address ? 'Wallet Connected' : 'Connect Wallet'}
					</button>
					<button
						onClick={sendPayment}
						disabled={!address || !chain || isProcessing}
						className="px-4 py-2 rounded-lg bg-green-500 hover:bg-green-600 text-white disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
					>
						{isProcessing ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
						<span>{isProcessing ? 'Processing...' : 'Pay & Post Job'}</span>
					</button>
				</div>
			</div>

			{address && (
				<div className="mt-4 text-sm text-gray-400 break-all">
					Connected: <span className="text-white">{address}</span>
				</div>
			)}

			{txHash && (
				<div className="mt-4 text-sm text-green-400 break-all flex items-center">
					<LinkIcon className="w-4 h-4 mr-2" />
					<span>Tx: {txHash}</span>
				</div>
			)}

			{error && (
				<div className="mt-4 text-sm text-red-400 flex items-center"><AlertCircle className="w-4 h-4 mr-2" />{error}</div>
			)}
			{success && (
				<div className="mt-4 text-sm text-green-400 flex items-center"><CheckCircle className="w-4 h-4 mr-2" />{success}</div>
			)}
		</div>
	);
};

export default WalletPayment;


