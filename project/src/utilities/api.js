export const apiFetch = async (
  url,
  options = {}
) => {
  let token =
    localStorage.getItem("accessToken");

  options.headers = {
    ...options.headers,
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };

  let response = await fetch(url, options);

  if (response.status === 401) {
    const refreshToken =
      localStorage.getItem("refreshToken");

    const refreshResponse = await fetch(
      "http://localhost:5000/api/auth/refresh-token",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          refreshToken,
        }),
      }
    );

    const refreshData =
      await refreshResponse.json();

    if (refreshData.success) {
      localStorage.setItem(
        "accessToken",
        refreshData.accessToken
      );

      options.headers.Authorization =
        `Bearer ${refreshData.accessToken}`;

      response = await fetch(url, options);
    } else {
      localStorage.clear();
      window.location.href = "/login";
    }
  }

  return response;
};