import { SYSTEM_PROMPT } from "@/lib/prompt";
import ModelClient, { isUnexpected } from "@azure-rest/ai-inference";
import { AzureKeyCredential } from "@azure/core-auth";

const token = process.env["GITHUB_TOKEN"];
const endpoint = "https://models.github.ai/inference";
const model = "openai/gpt-4.1-nano";

export async function generate(messages: { role: string; content: string }[]) {

  const client = ModelClient(
    endpoint,
    new AzureKeyCredential(token ?? ""),
  );

  console.log(messages, token);

  const response = await client.path("/chat/completions").post({
    body: {
      messages: [{ role: "system", content: SYSTEM_PROMPT }, ...messages],
      temperature: 1,
      top_p: 1,
      model: model
    }
  });

  if (isUnexpected(response)) {
    throw response.body.error;
  }

  console.log("token count", response.body.usage.total_tokens);

  // console.log(response.body.choices[0].message.content);
  return response.body.choices[0].message.content;
}