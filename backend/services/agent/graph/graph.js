import { StateGraph } from "@langchain/langgraph";
import {agentState} from "./state.js"
import { chatAgent } from "../agents/chat.agent";
import { searchAgent } from "../agents/search.agent";
import { codingAgent } from "../agents/coding.agent";
import { pdfAgent } from "../agents/pdf.agent";
import { visionAgent } from "../agents/vision.agent.js";
import { pptAgent } from "../agents/ppt.agent.js";

const workflow = new StateGraph(agentState)

workflow.addNode("router", router)
workflow.addNode("chat",chatAgent)
workflow.addNode("search" , searchAgent)
workflow.addNode("coding", codingAgent)
workflow.addNode("pdf", pdfAgent)
workflow.addNode("ppt", pptAgent)
workflow.addNode("vision", visionAgent)

workflow.addEdge("__start__", "router")
workflow.addConditionalEdges("router", (state)=>{
    switch(state.agent){
        case "chat":
            return "chat";
        case "search":
            return "search";
        case "pdf":
            return "pdf"
        case "coding":
            return "coding"
        case "vision":
            return "vision"
        case "ppt":
            return "ppt"

        default:
            break;
    }
},
{
  chat: "chat",
  search: "search",
  coding : "coding",
  pdf: "pdf",
  ppt : "ppt",
  vision: "vision"
}
)

workflow.addEdge("search", "chat")
workflow.addEdge("chat" ,"__end__")
workflow.addEdge("pdf", "__end__")
workflow.addEdge("ppt", "__end__")
workflow.addEdge("ppt", "__end__")
workflow.addEdge("vision", "__end__")

export const graph = workflow.compile()
