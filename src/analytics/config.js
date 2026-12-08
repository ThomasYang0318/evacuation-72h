'use strict';
/**
 * Public tracker configuration. A Umami Website ID is NOT a password/API key.
 * This starts disabled until the owner enters the ID from their private Umami
 * account. Never commit an Umami login, API key, password, or private token.
 */
const GAME_ANALYTICS_CONFIG=Object.freeze({
 version:'v2.1',
 websiteId:'',
 hostname:'thomasyang0318.github.io',
 paths:Object.freeze(['/evacuation-72h/','/evacuation-72h/index.html']),
 trackerUrl:'https://cloud.umami.is/script.js'
});
