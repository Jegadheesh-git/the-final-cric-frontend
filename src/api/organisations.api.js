import api from "./axios";

export const myOrganisation= () => (
    api.get('/api/organizations/me/')
)

export const inviteUser = (payload) => {
    return api.post('/api/organizations/invite/', payload)
} 