// From @orbit-db/core (MIT)
import { noise } from "@chainsafe/libp2p-noise";
import { yamux } from "@chainsafe/libp2p-yamux";
import { circuitRelayTransport } from "@libp2p/circuit-relay-v2";
import { gossipsub } from "@libp2p/gossipsub";
import { identify } from "@libp2p/identify";
import { webRTC } from "@libp2p/webrtc";
import { webSockets } from "@libp2p/websockets";
import { MemoryBlockstore } from "blockstore-core";
import { LevelBlockstore } from "blockstore-level";
import { createHelia } from "helia";
import type { HeliaWithLibp2p } from "@helia/libp2p";

const isBrowser = () => typeof window !== "undefined";

const Libp2pOptions = {
  addresses: {
    listen: ["/ip4/0.0.0.0/tcp/0/ws", "/p2p-circuit"],
  },
  transports: [webSockets(), webRTC(), circuitRelayTransport()],
  connectionEncryption: [noise()],
  streamMuxers: [yamux()],
  connectionGater: {
    denyDialMultiaddr: () => false,
  },
  services: {
    identify: identify(),
    pubsub: gossipsub({ allowPublishToZeroTopicPeers: true }),
  },
};

/**
 * A basic Libp2p configuration for browser nodes.
 */
const Libp2pBrowserOptions = {
  addresses: {
    listen: ["/webrtc", "/p2p-circuit"],
  },
  transports: [webSockets(), webRTC(), circuitRelayTransport()],
  connectionEncryption: [noise()],
  streamMuxers: [yamux()],
  connectionGater: {
    denyDialMultiaddr: () => false,
  },
  services: {
    identify: identify(),
    pubsub: gossipsub({ allowPublishToZeroTopicPeers: true }),
  },
};

export const createTestHelia = async ({
  directory,
}: {
  directory?: string;
} = {}): Promise<HeliaWithLibp2p> => {
  const libp2pOptions = isBrowser() ? Libp2pBrowserOptions : Libp2pOptions;

  const blockstore = directory
    ? new LevelBlockstore(`${directory}/blocks`)
    : new MemoryBlockstore();

  const heliaOptions = {
    blockstore,
    libp2p: libp2pOptions,
  };

  return await createHelia({ ...heliaOptions }).start();
};
