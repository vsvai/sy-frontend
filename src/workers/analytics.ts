import { Socket, io } from "socket.io-client";

(() => {
  const wsEndpoint = "https://api.sudoyantra.com";
  let ws: Socket | undefined;

  const createWebSocketClient = ({
    token,
    applicationid,
  }: {
    token: string;
    applicationid: string;
  }) => {
    ws = io(wsEndpoint, {
      extraHeaders: {
        Authorization: `Bearer ${token}`,
        applicationid,
      },
    });

    ws.on("connect", () => {
      console.log("analytics worker connected");
    });

    ws.on("disconnect", () => {
      console.log("analytics worker disconnected");
      setTimeout(() => {
        createWebSocketClient({ token, applicationid });
      }, 1000);
    });

    ws.on("analytics", (data) => {
      console.log("analytics", data);
      postMessage(data);
    });
  };

  onmessage = async (event) => {
    switch (event.data.type) {
      case "init":
        console.log("analytics worker init");
        createWebSocketClient(event.data.payload);
        break;
    }
  };
})();
