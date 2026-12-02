// Test script: fake localStorage with seeded data, load storage.js, check getRequests() and getNotifications()

// Setup fake localStorage
const fakeStorage = {
    _data: {},
    getItem: function(key) { return this._data[key] || null; },
    setItem: function(key, value) { this._data[key] = value; }
};

// Save original localStorage
const origGlobalLocalStorage = global.localStorage;
global.localStorage = fakeStorage;

// Load seed data first, then storage
try {
    // Seed data setup - create demo requests and notifications
    const INITIAL_DATA = require('./js/app').INITIAL_DATA;
    
    // Set up fake localStorage with seeded data
    fakeStorage.setItem('csh_students', JSON.stringify(INITIAL_DATA.students));
    fakeStorage.setItem('csh_skills', JSON.stringify(INITIAL_DATA.skills));
    fakeStorage.setItem('csh_requests', JSON.stringify(INITIAL_DATA.requests));
    fakeStorage.setItem('csh_notifications', JSON.stringify(INITIAL_DATA.notifications));
    fakeStorage.setItem('csh_currentUser', JSON.stringify(INITIAL_DATA.currentUser));
    fakeStorage.setItem('csh_seed_version', '2');
    
    // Now load storage module
    const storage = require('./js/storage');
    
    // Get demo user
    const demoUserId = 'u_demo';
    
    // Test getRequests
    const requests = storage.getRequests();
    console.log('=== getRequests() results ===');
    console.log('Total requests:', requests.length);
    console.log('Requests for u_demo:', requests.filter(r => r.learnerId === demoUserId || r.mentorId === demoUserId).length);
    requests.forEach((r, i) => {
        console.log('  Request ' + i + ': id=' + r.id + ', status=' + r.status + ', learnerId=' + r.learnerId + ', mentorId=' + r.mentorId + ', message=' + (r.message ? r.message.substring(0, 30) + '...' : 'undefined'));
    });
    
    // Test getNotifications
    const notif = storage.getNotifications(demoUserId);
    console.log('\n=== getNotifications(u_demo) results ===');
    console.log('Total notifications for u_demo:', notif.length);
    notif.forEach((n, i) => {
        console.log('  Notification ' + i + ': id=' + n.id + ', type=' + n.type + ', message=' + (n.message ? n.message.substring(0, 40) + '...' : 'undefined') + ', isRead=' + n.isRead);
    });
    
    // Test unreadCount
    const unread = storage.unreadCount(demoUserId);
    console.log('\n=== unreadCount(u_demo) ===');
    console.log('Unread notifications:', unread);
    
    // Check if data is greater than zero
    const requestCount = requests.filter(r => r.learnerId === demoUserId || r.mentorId === demoUserId).length;
    const notifCount = notif.length;
    const unreadCount = unread;
    
    console.log('\n=== SUMMARY ===');
    console.log('Request count > 0:', requestCount > 0);
    console.log('Notification count > 0:', notifCount > 0);
    console.log('Unread count > 0:', unreadCount > 0);
    
    if (requestCount > 0 && notifCount > 0 && unreadCount >= 0) {
        console.log('\\nSUCCESS: All data is loading correctly!');
    } else {
        console.log('\\nFAILURE: Data loading is broken');
    }
    
} catch (e) {
    console.error('Error:', e.message);
    console.error(e.stack);
} finally {
    // Restore original localStorage
    global.localStorage = origGlobalLocalStorage;
}
