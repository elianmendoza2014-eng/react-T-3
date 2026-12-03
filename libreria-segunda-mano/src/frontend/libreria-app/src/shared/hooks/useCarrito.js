import { useContext } from "react";
import { CarritoContext } from "../contexts/CarritoContext";

export const useCarrito = () => useContext(CarritoContext);
