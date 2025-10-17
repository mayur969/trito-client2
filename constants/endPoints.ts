
export const apiEndpoints ={

    auth: {
        checkUsername: "/auth/checkUsername",                               //Query param- username
        getOtp: "/auth/generateOtp",
        verifyOtp: "/auth/verifyOtp",
        oAuth: "/auth/oAuthSignup",
        register: "/auth/register",
        login: "/auth/login",
        logout: "/auth/logout"
    },

    user: {
        userProfile: "/users/profile/{userName}",
        editProfile: "/users/profile",
        searchProfiles: "/users/search/{search}",
        getPrivacyPolicy: "/users/privacy-policy",
        setPrivacyPolicy: "/users/privacy-policy",
        profileActions: "/users/profile-actions",
        getFollowers: "/users/followers/{userName}",                        //Query param- cursor
        getFollowing: "/users/followings/{userName}",                       //Query param- cursor
        getFriends: "/users/friends/{userName}",                            //Query param- cursor
        getFriendRequests: "/users/friendRequests"
    },

    eventPost: {
        createEventPost: "/event",
        getUserEventPosts: "/event/userPosts",                              //Query param- type(past, current), 
        getEventPostDetails: "/event/{postId}",
        updateEventPostDetails: "/event/{postId}", 
        eventPostAction: "/event/eventActionRequest",
        getEventRequests: "/event/{eventId}/joinRequests",
        getPosts: "/event"                                                  //With params- searchText, lat, lon, searchRadius
    },

    socialPost: {
        createPost: "/socialPost/create",
        uploadComplete: "/socialPost/uploadComplete",
        feedPosts: "/socialPost/feed",
        updateFeedPull: "/socialPost/feed/update",
        editPost: "/socialPost/{socialPostId}",
        deletePost: "/socialPost/{socialPostId}",
        userSocialPosts: "/socialPost/getUserSocialPosts/{userName}",       //Query param- cursor
        socialPostActions: "/socialPost/{socialPostId}/actions",            //Query param- action
        getReactedUsersForPost: "/socialPost/{socialPostId}/reactedUsers",  //Query param- type(like, dislike), cursor
        postComment: "/socialPost/{socialPostId}/comments",
        getPostComments: "/socialPost/{socialPostId}/comments",             //Query param- cursor
        deleteComment: "/socialPost/comments/{commentId}"
    },

    chats:{
        createChatGroup: "/chats/createGroup",
        leaveChatGroup: "/chats/leaveGroup/{chatGroupId}",
        getChatGroups: "/chats",
        getChats: "/chats/{chatGroupId}",                                   //Query param- cursor
        postMessage: "/chats/addMessage",
    },

    googleapi: {
        placesAutocomplete: "https://maps.googleapis.com/maps/api/place/autocomplete/json",
        placesDetails: "https://maps.googleapis.com/maps/api/place/details/json",
    },

    termsOfService: "/terms-of-service",
    privacyPolicy: "/privacy-policy",
}