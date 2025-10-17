import axios from "axios";

type CountryData = {
  cca2: string;
  name: {
    common: string;
  };
  idd: {
    root: string;
    suffixes?: string[];
  };
  flags: {
    png: string;
  };
};

type MappedData = {
  code: string;
  name: string;
  callingCodes: string;
  flag: string;
};

const CountryCode = async (): Promise<MappedData[] | Error> => {
  try {
    const response = await axios.get<CountryData[]>(
      `https://restcountries.com/v3.1/all?fields=name,idd,cca2,flags`
    );
    const data = response.data;

    const mappedData: MappedData[] = data.map((item) => ({
      code: item.cca2,
      name: item.name.common,
      callingCodes:
        item.idd.suffixes?.length === 1
          ? item.idd.root + item.idd.suffixes[0]
          : item.idd.root,
      flag: item.flags.png,
    }));

    return mappedData;
  } catch (err) {
    if (axios.isAxiosError(err)) {
      return new Error(err.message);
    } else {
      return new Error("An unknown error occurred");
    }
  }
};

export default CountryCode;
