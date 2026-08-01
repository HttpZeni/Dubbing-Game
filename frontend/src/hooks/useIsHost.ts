import { useEffect, useState } from "react";

export function useIsHost(lobbyId: string) {
    const [isHost, setIsHost] = useState(false);

    useEffect(() => {
        let cancelled = false;

        async function load() {
        const res = await fetch(`http://localhost:8000/get-host/${lobbyId}`);
        const host = await res.json();
        if (!cancelled) {
            setIsHost(host?.uuid === localStorage.getItem("playerUuid"));
        }
        }

        load();
        return () => { cancelled = true; };
    }, [lobbyId]);

    return isHost;
}