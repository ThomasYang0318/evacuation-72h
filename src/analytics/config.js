'use strict';
/**
 * Public tracker configuration. A Umami Website ID is NOT a password/API key.
 * The website owner supplied this public Umami Website ID. It is not a secret.
 * Never commit an Umami login, API key, password, or private token.
 */
const GAME_ANALYTICS_CONFIG=Object.freeze({
 version:'v2.2',
 websiteId:'a209b55b-5865-4054-bd4a-562de759ad06',
 hostname:'thomasyang0318.github.io',
 paths:Object.freeze(['/evacuation-72h/','/evacuation-72h/index.html']),
 trackerUrl:'https://cloud.umami.is/script.js'
});
