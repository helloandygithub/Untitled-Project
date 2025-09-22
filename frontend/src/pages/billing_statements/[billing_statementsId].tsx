import { mdiChartTimelineVariant, mdiUpload } from '@mdi/js'
import Head from 'next/head'
import React, { ReactElement, useEffect, useState } from 'react'
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import dayjs from "dayjs";

import CardBox from '../../components/CardBox'
import LayoutAuthenticated from '../../layouts/Authenticated'
import SectionMain from '../../components/SectionMain'
import SectionTitleLineWithButton from '../../components/SectionTitleLineWithButton'
import { getPageTitle } from '../../config'

import { Field, Form, Formik } from 'formik'
import FormField from '../../components/FormField'
import BaseDivider from '../../components/BaseDivider'
import BaseButtons from '../../components/BaseButtons'
import BaseButton from '../../components/BaseButton'
import FormCheckRadio from '../../components/FormCheckRadio'
import FormCheckRadioGroup from '../../components/FormCheckRadioGroup'
import { SelectField } from "../../components/SelectField";
import { SelectFieldMany } from "../../components/SelectFieldMany";
import { SwitchField } from '../../components/SwitchField'
import {RichTextField} from "../../components/RichTextField";

import { update, fetch } from '../../stores/billing_statements/billing_statementsSlice'
import { useAppDispatch, useAppSelector } from '../../stores/hooks'
import { useRouter } from 'next/router'

const EditBilling_statements = () => {
  const router = useRouter()
  const dispatch = useAppDispatch()
  const initVals = {

    'statement_number': '',

    submission_date: new Date(),

    submitted_by: null,

    status: '',

  }
  const [initialValues, setInitialValues] = useState(initVals)

  const { billing_statements } = useAppSelector((state) => state.billing_statements)

  const { billing_statementsId } = router.query

  useEffect(() => {
    dispatch(fetch({ id: billing_statementsId }))
  }, [billing_statementsId])

  useEffect(() => {
    if (typeof billing_statements === 'object') {
      setInitialValues(billing_statements)
    }
  }, [billing_statements])

  useEffect(() => {
      if (typeof billing_statements === 'object') {

          const newInitialVal = {...initVals};

          Object.keys(initVals).forEach(el => newInitialVal[el] = (billing_statements)[el])

          setInitialValues(newInitialVal);
      }
  }, [billing_statements])

  const handleSubmit = async (data) => {
    await dispatch(update({ id: billing_statementsId, data }))
    await router.push('/billing_statements/billing_statements-list')
  }

  return (
    <>
      <Head>
        <title>{getPageTitle('Edit billing_statements')}</title>
      </Head>
      <SectionMain>
        <SectionTitleLineWithButton icon={mdiChartTimelineVariant} title={'Edit billing_statements'} main>
        {''}
        </SectionTitleLineWithButton>
        <CardBox>
          <Formik
            enableReinitialize
            initialValues={initialValues}
            onSubmit={(values) => handleSubmit(values)}
          >
            <Form>

    <FormField
        label="StatementNumber"
    >
        <Field
            name="statement_number"
            placeholder="StatementNumber"
        />
    </FormField>

      <FormField
          label="SubmissionDate"
      >
          <DatePicker
              dateFormat="yyyy-MM-dd hh:mm"
              showTimeSelect
              selected={initialValues.submission_date ?
                  new Date(
                      dayjs(initialValues.submission_date).format('YYYY-MM-DD hh:mm'),
                  ) : null
              }
              onChange={(date) => setInitialValues({...initialValues, 'submission_date': date})}
          />
      </FormField>

    <FormField label='SubmittedBy' labelFor='submitted_by'>
        <Field
            name='submitted_by'
            id='submitted_by'
            component={SelectField}
            options={initialValues.submitted_by}
            itemRef={'users'}

            showField={'firstName'}

        ></Field>
    </FormField>

    <FormField label="Status" labelFor="status">
        <Field name="status" id="status" component="select">

            <option value="pending">pending</option>

            <option value="approved">approved</option>

            <option value="rejected">rejected</option>

        </Field>
    </FormField>

              <BaseDivider />
              <BaseButtons>
                <BaseButton type="submit" color="info" label="Submit" />
                <BaseButton type="reset" color="info" outline label="Reset" />
                <BaseButton type='reset' color='danger' outline label='Cancel' onClick={() => router.push('/billing_statements/billing_statements-list')}/>
              </BaseButtons>
            </Form>
          </Formik>
        </CardBox>
      </SectionMain>
    </>
  )
}

EditBilling_statements.getLayout = function getLayout(page: ReactElement) {
  return (
      <LayoutAuthenticated>
          {page}
      </LayoutAuthenticated>
  )
}

export default EditBilling_statements
