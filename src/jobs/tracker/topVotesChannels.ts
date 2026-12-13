import { Client } from 'discord.js';
import { Server, getServers } from '../../services/trackerService';
import { topVotesChannels, bedrockTopVotesChannels } from '../../config.json';
import { getMedal, updateStatsChannel } from '../../services/messagingService';

// Ranked by this month's votes
async function updateTopVotesChannels(client: Client, servers: Server[], type: 'java' | 'bedrock', channelIds: string[]) {
  if (channelIds.length === 0) return;

  // On the 1st everyone is back to 0, so all-time votes break the ties.
  const sortedServers = servers
    .filter(server => server.type === type)
    .sort((a, b) => b.month_votes - a.month_votes || b.votes - a.votes);

  await Promise.all(
    sortedServers
      .slice(0, channelIds.length)
      .map((server, index) =>
        updateStatsChannel(client, channelIds[index], server, `${getMedal(index)}・${server.name}「${server.month_votes}🗳️」`)
          .catch(err => console.error(`Failed to update channel ${channelIds[index]}:`, err))
      )
  );
}

const job: TrackerJob = {
  cronTime: '0 */5 * * * *',
  async execute(client: Client) {
    try {
      const servers = await getServers();

      if (servers == null) {
        return console.error("[!] Fetching servers failed");
      }

      await Promise.all([
        updateTopVotesChannels(client, servers, 'java', topVotesChannels),
        updateTopVotesChannels(client, servers, 'bedrock', bedrockTopVotesChannels),
      ]);
    } catch (error) {
      console.error('Error executing job:', error);
    }
  },
};

export default job;
