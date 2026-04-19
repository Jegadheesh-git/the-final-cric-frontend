//const RAW_API_ORIGIN =
//  import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

//const RAW_API_ORIGIN = "https://api.zencricketdata.com";
const RAW_API_ORIGIN = "http://localhost:8000";


export const API_ORIGIN = RAW_API_ORIGIN.replace(/\/+$/, "");

export const API_BASE_URL = API_ORIGIN.endsWith("/api")
  ? API_ORIGIN
  : `${API_ORIGIN}/api`;

// export const API_BASE_URL = "https://api.zencricketdata.com/api";

