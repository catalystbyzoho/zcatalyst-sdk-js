/**
 * Catalyst DataStreams — Catalyst DataStreams service operations
 *
 * @module @zcatalyst/datastreams
 * @packageDocumentation
 */

export { DataStreamsAdmin as DataStreams } from './datastreams.js';
export type {
	ApiResponse,
	ChannelDetails,
	ChannelLiveCountResponse,
	ChannelUser,
	DatastreamErrorResponse,
	DataStreamsConfig,
	GetAllChannelsResponse,
	GetChannelResponse,
	TokenResponse
} from './utils/interfaces.js';
export { DataStreamsWebSocket } from './web-socket.js';
