/** ユースケースの基底。1クラス1ユースケースで、execute だけを公開する */
export abstract class BaseUseCase<Input, Output> {
  abstract execute(input: Input): Promise<Output>;
}
