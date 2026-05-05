import { useState } from "react";
import { Show, SignInButton, SignUpButton, UserButton } from "@clerk/react";

function App() {
  const [count, setCount] = useState(0);

  return (
    <>
      <header>
        <Show when="signed-out">
          <SignInButton />
          <SignUpButton />
        </Show>
        <Show when="signed-in">
          <UserButton />
        </Show>
      </header>
    </>
  );
}

export default App;
