<template>
    <b-nav-item-dropdown no-caret id="notifications" text="Notifications" class="btn nav-btn">
        <b-dropdown-text text-class="error" v-if="this.errorMsg !== ''">{{ this.errorMsg }}</b-dropdown-text>
        <b-dropdown-text v-if="!this.notifications.length && this.retrievedOnce">You have no notifications!</b-dropdown-text>
        <b-dropdown-item-button v-for="notification in this.notifications" v-bind:key="notification._id" @click="this.markViewed(notification._id)">
             <p>
                 {{ notification.content }}
                 <b-badge v-if="!notification.viewed" variant="danger">Unread</b-badge>
                 <b-badge v-else variant="secondary">Read</b-badge>
            </p>
        </b-dropdown-item-button>
    </b-nav-item-dropdown>
</template>

<script>
import { Api } from '../../Api'

export default {
    name: 'Notifications',
    mounted() {
        try {
            this.userID = localStorage.getItem('userID')
        }
        catch(e) {
            console.error(e)
        }

        if(this.userID) {
            this.getAll()
        }
        const interval = setInterval(() => {
            if(this.userID) {
                this.getAll()
            }
        }, 10000)
    },
    data() {
        return {
            retrievedOnce: false,
            failed: false,
            userID: '',
            errorMsg: '',
            notifications: []
        }
    },
    methods: {
        getAll() {
            Api.get(`v1/notification/getAll/${this.userID}`).then((response) => {
                this.notifications = response.data.data
                if(!this.retrievedOnce) {
                    this.retrievedOnce = true
                }
                if(this.failed) {
                    this.failed = false
                    this.errorMsg = ''
                }
            }).catch(err => {
                this.errorMsg = 'Failed to retrieve notifications'
            })
        },
        markViewed(notificationID) {    // Or notification._id as param
            Api.patch(`v1/notification/markRead/${notificationID}`).then(response => {
                this.getAll()
            })
        }
    }
}
</script>

<style scoped>
.error {
    color: rgb(146, 19, 44);
}
</style>
