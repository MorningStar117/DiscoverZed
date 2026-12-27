export async function getConfig() {
  try {
    const response = await fetch('/config.json');
    if (!response.ok) return null;
    const config = await response.json();
    return config.url && config.anonKey ? config : null;
  } catch {
    return null;
  }
}

export function createSupabase(config) {
  if (!config) return null;
  const headers = {
    apikey: config.anonKey,
  };
  const request = async (path, options = {}, token) => {
    const response = await fetch(config.url + path, {
      ...options,
      headers: {
        ...headers,
        ...(token ? {Authorization: 'Bearer ' + token} : {}),
        ...(options.body ? {'Content-Type': 'application/json'} : {}),
        ...(options.headers || {}),
      },
    });
    const text = await response.text();
    let data = text ? JSON.parse(text) : null;
    if (!response.ok) throw new Error(data?.msg || data?.message || data?.error_description || 'Supabase request failed');
    return data;
  };
  return {
    async signUp(email, password, fullName) {
      const redirectTo=location.origin+'/#account';
      return request('/auth/v1/signup', {method:'POST',headers:{'X-GoTrue-Redirect-To':redirectTo},body:JSON.stringify({email,password,data:{full_name:fullName||''}})});
    },
    async signIn(email, password) {
      return request('/auth/v1/token?grant_type=password', {method:'POST', body:JSON.stringify({email,password})});
    },
    async recover(email) {
      return request('/auth/v1/recover', {method:'POST', body:JSON.stringify({email})});
    },
    async resendConfirmation(email) {
      const redirectTo=location.origin+'/#account';
      return request('/auth/v1/resend', {method:'POST',headers:{'X-GoTrue-Redirect-To':redirectTo},body:JSON.stringify({type:'signup',email})});
    },
    async getUser(accessToken) {
      return request('/auth/v1/user', {method:'GET'}, accessToken);
    },
    async upsertProfile(accessToken, profile) {
      return request('/rest/v1/profiles', {
        method:'POST',
        headers:{Prefer:'resolution=merge-duplicates,return=representation'},
        body:JSON.stringify(profile),
      }, accessToken);
    },
    async getProfile(accessToken, userId) {
      return request('/rest/v1/profiles?id=eq.' + encodeURIComponent(userId) + '&select=*', {method:'GET'}, accessToken);
    },
    async createBooking(accessToken, booking) {
      return request('/rest/v1/bookings', {
        method:'POST',
        headers:{Prefer:'return=representation'},
        body:JSON.stringify(booking),
      }, accessToken);
    },
    async getBookings(accessToken) {
      return request('/rest/v1/bookings?select=*&order=created_at.desc', {method:'GET'}, accessToken);
    },
    async getAllProfiles(accessToken) {
      return request('/rest/v1/profiles?select=*&order=updated_at.desc', {method:'GET'}, accessToken);
    },
    async getAllBookings(accessToken) {
      return request('/rest/v1/bookings?select=*&order=created_at.desc', {method:'GET'}, accessToken);
    },
    async getStays() {
      return request('/rest/v1/stays?select=*&active=eq.true&order=name.asc');
    },
    async getAllStays(accessToken) {
      return request('/rest/v1/stays?select=*&order=name.asc', {method:'GET'}, accessToken);
    },
    async createStay(accessToken, stay) {
      return request('/rest/v1/stays', {
        method:'POST',
        headers:{Prefer:'return=representation'},
        body:JSON.stringify(stay),
      }, accessToken);
    },
    async updateStay(accessToken, stayId, stay) {
      return request('/rest/v1/stays?id=eq.' + encodeURIComponent(stayId), {
        method:'PATCH',
        headers:{Prefer:'return=representation'},
        body:JSON.stringify(stay),
      }, accessToken);
    },
    async deleteStay(accessToken, stayId) {
      return request('/rest/v1/stays?id=eq.' + encodeURIComponent(stayId), {
        method:'DELETE',
        headers:{Prefer:'return=representation'},
      }, accessToken);
    },
    async uploadStayImage(accessToken, file) {
      if (!file) throw new Error('Choose an image first');
      const safeName=file.name.replace(/[^a-zA-Z0-9_.-]/g,'-');
      const path='stays/'+Date.now()+'-'+safeName;
      const response=await fetch(config.url+'/storage/v1/object/stay-images/'+path, {
        method:'POST',
        headers:{
          apikey:config.anonKey,
          Authorization:'Bearer '+accessToken,
          'Content-Type':file.type||'application/octet-stream',
          'x-upsert':'true',
        },
        body:file,
      });
      const text=await response.text();
      let data=text?JSON.parse(text):null;
      if(!response.ok)throw new Error(data?.message||data?.error||'Image upload failed');
      return config.url+'/storage/v1/object/public/stay-images/'+path;
    },
    async updateBookingStatus(accessToken, bookingId, status) {
      return request('/rest/v1/bookings?id=eq.' + encodeURIComponent(bookingId), {
        method:'PATCH',
        headers:{Prefer:'return=representation'},
        body:JSON.stringify({status,updated_at:new Date().toISOString()}),
      }, accessToken);
    },
  };
}
