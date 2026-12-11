import styled from "styled-components";

const Div = styled.div<{ space: string }>`
    height: ${(props) => props.space};
    background-color: #00030f;
`;
export default Div;
