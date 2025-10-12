import React, { useState, useEffect } from "react";
import styled, { createGlobalStyle } from "styled-components";

const GlobalStyle = createGlobalStyle`
    body {
        background-color: ${({ themeMode }) =>
            themeMode === "dark" ? "#164d71" : "black"};
        color: ${({ themeMode }) => (themeMode === "dark" ? "#f5f5f5" : "#222")};
        transition: background-color 0.4s, color 0.4s;
    }
`;

const Switch = () => {
    const [isDark, setIsDark] = useState(() => {
        return localStorage.getItem("theme") === "dark";
    });

    useEffect(() => {
        const theme = isDark ? "dark" : "light";
        localStorage.setItem("theme", theme);
    }, [isDark]);

    return (
        <StyledWrapper>
            <GlobalStyle themeMode={isDark ? "dark" : "light"} />
            <input
                type="checkbox"
                className="theme-checkbox"
                checked={isDark}
                onChange={() => setIsDark(!isDark)}
            />
        </StyledWrapper>
    );
};

const StyledWrapper = styled.div`
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 1rem;

    .theme-checkbox {
        --toggle-size: 16px;
        -webkit-appearance: none;
        -moz-appearance: none;
        appearance: none;
        width: 6em;
        height: 2.15em;
        background: linear-gradient(to right, #efefef 50%, #2a2a2a 50%) no-repeat;
        background-size: 205%;
        background-position: 0;
        transition: 0.4s;
        border-radius: 99em;
        position: relative;
        cursor: pointer;
        font-size: var(--toggle-size);
    }

    .theme-checkbox::before {
        content: "";
        width: 1.6em;
        height: 1.6em;
        position: absolute;
        top: 0.275em;
        left: 0.238em;
        background: linear-gradient(to right, #efefef 50%, #2a2a2a 50%) no-repeat;
        background-size: 205%;
        background-position: 100%;
        border-radius: 50%;
        transition: 0.4s;
    }

    .theme-checkbox:checked::before {
        left: calc(100% - 2.25em - 0.120em);
        height: 1.6em;
        width: 1.6em;
        top: 0.275em;
        background-position: 0;
    }

    .theme-checkbox:checked {
        background-position: 100%;
    }
`;

export default Switch;